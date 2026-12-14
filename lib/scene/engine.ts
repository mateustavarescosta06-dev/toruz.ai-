import { BACK_FS, COPY_FS, DOWN_FS, DUST_FS, DUST_VS, FINAL_FS, QUAD_VS, THREAD_FS, THREAD_VS, TRAIL_FS, UP_FS } from "./glsl";
import { BASE, FINISH, SHOTS, type Look, type Shot } from "./script";
import { POINTS, SHAPE_NAMES, type ShapeName, SHAPES, THREADS } from "./shapes";

const TAU = Math.PI * 2;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => x * x * (3 - 2 * x);
/** Parte e chega devagar: a câmera nunca dá tranco. */
const glide = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

type Num = number | readonly number[];
const blend = <T extends Num>(a: T, b: T, t: number): T =>
  (typeof a === "number" ? a + ((b as number) - a) * t : a.map((v, i) => v + ((b as readonly number[])[i] - v) * t)) as T;

function blendLook(a: Look, b: Look, t: number): Look {
  const out = {} as Record<string, Num>;
  for (const k of Object.keys(a) as (keyof Look)[]) out[k] = blend(a[k] as Num, b[k] as Num, t);
  return out as unknown as Look;
}

/** Sete paradas com percurso curto entre elas: dá tempo de ler cada uma. */
function paced(u: number, calm: boolean) {
  const x = clamp(u) * 7;
  const k = Math.min(6, Math.floor(x));
  return Math.min(6, k + (calm ? 0 : glide(clamp((x - k - 0.6) / 0.4))));
}

/** Resolve uma cena no ponto u (0 a 1) para a proporção da tela: tall vai de 0 (deitada) a 1 (em pé). */
function resolve(shot: Shot, u: number, tall: number, calm: boolean): Look {
  const look = compose(shot, u, tall);
  if (shot.pace === "spin") {
    look.spin = paced(u, calm) / 7;
    look.key = [(0.5 + look.spin) % 1, look.key[1], look.key[2], look.key[3]];
  }
  if (shot.pace === "key") look.key = [(paced(u, calm) + 0.5) / 7, look.key[1], look.key[2], look.key[3]];
  return look;
}

function compose(shot: Shot, u: number, tall: number): Look {
  const from: Look = { ...BASE, ...shot.from };
  const to: Look = { ...from, ...shot.to };
  const wide = u <= 0 ? from : blendLook(from, to, u);
  if (tall <= 0) return wide;
  const tFrom: Look = { ...from, ...shot.tall };
  const tTo: Look = { ...tFrom, ...shot.to, ...(shot.tall?.eye ? { eye: shot.tall.eye } : {}), ...(shot.tall?.focus ? { focus: shot.tall.focus } : {}), ...shot.tallTo };
  return blendLook(wide, blendLook(tFrom, tTo, u), tall);
}

type Frame = { look: Look; a: Shot; b: Shot; morph: number; gain: number };

/** Onde a câmera está em uma posição da rolagem: parada em uma cena ou indo para a próxima. */
export function frameAt(pos: number, tall: number, calm: boolean): Frame {
  let i = 0;
  while (i < SHOTS.length - 1 && pos >= SHOTS[i + 1].at[0]) i++;
  const shot = SHOTS[i];
  const next = SHOTS[i + 1];
  if (pos <= shot.at[1] || !next) {
    const u = clamp((pos - shot.at[0]) / Math.max(shot.at[1] - shot.at[0], 0.001));
    return { look: resolve(shot, calm && !shot.pace && !shot.to?.key ? 0 : u, tall, calm), a: shot, b: shot, morph: 0, gain: 1 };
  }
  const t = clamp((pos - shot.at[1]) / (next.at[0] - shot.at[1]));
  const A = resolve(shot, 1, tall, calm);
  const B = resolve(next, 0, tall, calm);
  if (next.cut || calm) {
    // Sem percurso: uma cena apaga e a outra acende no mesmo fundo.
    const late = t > 0.5;
    const gain = smooth(Math.abs(t * 2 - 1));
    const look = { ...blendLook(A, B, smooth(t)) };
    const src = late ? B : A;
    Object.assign(look, { eye: src.eye, look: src.look, roll: src.roll, fov: src.fov, off: src.off, focus: src.focus, ap: src.ap, spin: src.spin, key: src.key, mat: src.mat, tint: src.tint });
    if (next.cut && late && !calm) look.eye = [src.eye[0], src.eye[1], src.eye[2] + (1 - t) * 2.4];
    return { look, a: late ? next : shot, b: late ? next : shot, morph: 0, gain };
  }
  return { look: blendLook(A, B, glide(t)), a: shot, b: next, morph: t, gain: 1 };
}

type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number };
type Program = { p: WebGLProgram; u: (name: string) => WebGLUniformLocation | null };

export type Scene = {
  /** Desenha um quadro. pos é a posição suavizada na rolagem; speed, a velocidade dela em telas por segundo. */
  render: (pos: number, speed: number, time: number, dt: number, intro: number) => void;
  /** Posição na tela, em px CSS, de um ponto da forma atual. */
  project: (p: readonly number[], spin?: number) => { x: number; y: number; front: boolean };
  resize: () => void;
  quality: (scale: number) => void;
  /** Escurece a cena inteira (0 a 1), para trocar de lugar sem atravessar o roteiro. */
  dim: (light: number) => void;
  /** Inclina de leve a câmera na direção do ponteiro (-1 a 1). */
  sway: (x: number, y: number) => void;
  look: () => Look;
};

/** O que a página conta para a cena. gate vai de 0 (aguardando) a 1 (aprovado). */
export type Signals = { gate: number };

export function createScene(canvas: HTMLCanvasElement, calm: () => boolean, signals: Signals): Scene | null {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const half = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");

  const compile = (vs: string, fs: string): Program => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    const cache = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (n) => (cache.has(n) ? cache.get(n)! : (cache.set(n, gl.getUniformLocation(p, n)), cache.get(n)!)) };
  };

  let prog: Record<"back" | "thread" | "dust" | "copy" | "trail" | "down" | "up" | "final", Program>;
  try {
    prog = {
      back: compile(QUAD_VS, BACK_FS),
      thread: compile(THREAD_VS, THREAD_FS),
      dust: compile(DUST_VS, DUST_FS),
      copy: compile(QUAD_VS, COPY_FS),
      trail: compile(QUAD_VS, TRAIL_FS),
      down: compile(QUAD_VS, DOWN_FS),
      up: compile(QUAD_VS, UP_FS),
      final: compile(QUAD_VS, FINAL_FS),
    };
  } catch (error) {
    console.error("Cena indisponível:", error);
    return null;
  }

  /* Formas: uma camada de textura para cada uma. */
  const layers = () => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA32F, POINTS, THREADS, SHAPE_NAMES.length);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    return tex;
  };
  const posTex = layers();
  const norTex = layers();

  // Só a abertura é calculada na chegada. As outras formas entram uma a uma nos momentos livres,
  // ou na hora, se a rolagem chegar antes.
  const ready = new Set<ShapeName>();
  const need = (name: ShapeName) => {
    if (ready.has(name)) return;
    ready.add(name);
    const shape = SHAPES[name]();
    const layer = SHAPE_NAMES.indexOf(name);
    for (const [tex, data] of [[posTex, shape.pos], [norTex, shape.nor]] as const) {
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, POINTS, THREADS, 1, gl.RGBA, gl.FLOAT, data);
    }
  };
  need("trails");
  need("torus");
  const idle = (run: () => void) => ("requestIdleCallback" in window ? window.requestIdleCallback(run, { timeout: 1200 }) : setTimeout(run, 120));
  const warm = () => {
    const next = SHAPE_NAMES.find((n) => !ready.has(n));
    if (!next || gl.isContextLost()) return;
    need(next);
    idle(warm);
  };
  setTimeout(() => idle(warm), 900);

  const index = new Uint32Array(THREADS * (POINTS - 1) * 6);
  for (let j = 0, k = 0; j < THREADS; j++) {
    for (let i = 0; i < POINTS - 1; i++) {
      const v = (j * POINTS + i) * 2;
      index.set([v, v + 1, v + 2, v + 1, v + 3, v + 2], k);
      k += 6;
    }
  }
  const empty = gl.createVertexArray();
  const strands = gl.createVertexArray();
  gl.bindVertexArray(strands);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  gl.bindVertexArray(empty);

  /* Alvos de desenho */
  const target = (w: number, h: number): Target => {
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, half ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, w, h };
  };
  const drop = (t?: Target) => t && (gl.deleteTexture(t.tex), gl.deleteFramebuffer(t.fbo));

  let back: Target, main: Target, trail: [Target, Target], chain: Target[] = [];
  let scale = 1;
  let cssW = 1;
  let cssH = 1;

  const resize = () => {
    cssW = Math.max(1, canvas.clientWidth);
    cssH = Math.max(1, canvas.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Teto de pixels: a cena é macia, então dispensa a resolução cheia de telas grandes e de celulares.
    const budget = (cssW < 820 ? 0.9e6 : 2.1e6) * scale;
    const fit = Math.min(dpr, Math.sqrt(budget / (cssW * cssH)));
    const w = Math.max(2, Math.round(cssW * fit));
    const h = Math.max(2, Math.round(cssH * fit));
    if (main && main.w === w && main.h === h) return;
    canvas.width = w;
    canvas.height = h;
    [back, main, ...(trail ?? []), ...chain].forEach(drop);
    back = target(Math.ceil(w / 4), Math.ceil(h / 4));
    main = target(w, h);
    trail = [target(w, h), target(w, h)];
    chain = [];
    for (let i = 1, cw = w, ch = h; i <= 6 && Math.min(cw, ch) > 12; i++) {
      cw = Math.ceil(cw / 2);
      ch = Math.ceil(ch / 2);
      chain.push(target(cw, ch));
    }
  };
  resize();

  const bind = (t: Target | null) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t?.fbo ?? null);
    gl.viewport(0, 0, t?.w ?? canvas.width, t?.h ?? canvas.height);
  };
  const sampler = (p: Program, name: string, unit: number, tex: WebGLTexture) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(p.u(name), unit);
  };
  const quad = () => gl.drawArrays(gl.TRIANGLES, 0, 3);

  /* Câmera */
  const view = new Float32Array(16);
  const proj = [1, 1, 0, 0];
  let current: Look = BASE;
  const aim = (l: Look) => {
    const [ex, ey, ez] = l.eye;
    let zx = ex - l.look[0];
    let zy = ey - l.look[1];
    let zz = ez - l.look[2];
    const zl = Math.hypot(zx, zy, zz) || 1;
    zx /= zl;
    zy /= zl;
    zz /= zl;
    const ux = Math.sin(l.roll);
    const uy = Math.cos(l.roll);
    let xx = uy * zz;
    let xy = -ux * zz;
    let xz = ux * zy - uy * zx;
    const xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl;
    xy /= xl;
    xz /= xl;
    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;
    view.set([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * ex + xy * ey + xz * ez), -(yx * ex + yy * ey + yz * ez), -(zx * ex + zy * ey + zz * ez), 1]);
    const f = 1 / Math.tan((l.fov * Math.PI) / 360);
    proj[0] = f / (cssW / cssH);
    proj[1] = f;
    proj[2] = l.off[0];
    proj[3] = l.off[1];
  };

  let flip = 0;
  let light = 1;
  let swayX = 0;
  let swayY = 0;

  const render: Scene["render"] = (pos, speed, time, dt, intro) => {
    if (gl.isContextLost()) return;
    const aspect = cssW / cssH;
    const tall = 1 - smooth(clamp((aspect - 0.72) / 0.5));
    const still = calm();
    const { look: l, a, b, morph, gain } = frameAt(pos, tall, still);
    if (swayX || swayY) l.eye = [l.eye[0] + swayX * 0.07, l.eye[1] + swayY * 0.05, l.eye[2]];
    current = l;
    need(a.shape);
    need(b.shape);
    const clock = still ? 0 : time;
    const rush = still ? 0 : clamp(Math.abs(speed) / 2.2);
    aim(l);

    gl.bindVertexArray(empty);
    gl.disable(gl.BLEND);

    // 1. Fundo, em um quarto da resolução: ele já é embaçado.
    bind(back);
    gl.useProgram(prog.back.p);
    const B = prog.back;
    gl.uniform1f(B.u("uTime"), clock + pos * 2.2);
    gl.uniform1f(B.u("uAspect"), aspect);
    gl.uniform1f(B.u("uGrey"), l.grey * (1 + rush * 0.7));
    gl.uniform1f(B.u("uSat"), l.sat);
    const sx = aspect < 1 ? 0.62 : 1;
    // No modo radial o fundo é a própria cena, então as luzes vêm inteiras.
    const lamp = intro * (FINISH.lamps + (1 - FINISH.lamps) * l.streak[3]);
    gl.uniform4f(B.u("uL1"), l.l1[0] * sx, l.l1[1], l.l1[2], l.l1[3] * lamp);
    gl.uniform4f(B.u("uL2"), l.l2[0] * sx, l.l2[1], l.l2[2], l.l2[3] * lamp);
    gl.uniform4fv(B.u("uHue"), l.hue);
    gl.uniform4fv(B.u("uStreak"), l.streak);
    quad();

    // 2. Cena
    bind(main);
    gl.useProgram(prog.copy.p);
    sampler(prog.copy, "uTex", 0, back.tex);
    quad();

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);

    const T = prog.thread;
    gl.useProgram(T.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, posTex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, norTex);
    gl.uniform1i(T.u("uPos"), 0);
    gl.uniform1i(T.u("uNor"), 1);

    // Na chegada, os fios saem dos riscos de luz e se enrolam no anel.
    const opening = intro < 1 && pos < 0.5;
    const trails = SHAPE_NAMES.indexOf("trails");
    const same = a.shape === b.shape;
    const layerA = opening ? trails : SHAPE_NAMES.indexOf(a.shape);
    const layerB = opening ? SHAPE_NAMES.indexOf(a.shape) : SHAPE_NAMES.indexOf(b.shape);
    const spinA = (l.spin + (a.idle ?? 0) * clock) * TAU;
    const spinB = (l.spin + (b.idle ?? 0) * clock) * TAU;
    gl.uniform1i(T.u("uA"), layerA);
    gl.uniform1i(T.u("uB"), layerB);
    gl.uniform1f(T.u("uM"), opening ? glide(clamp(intro * 1.08)) : same ? 0 : morph);
    gl.uniform1f(T.u("uStag"), 0.8);
    gl.uniform1f(T.u("uTurb"), opening ? 0.2 : (b.turb ?? 0.12) * (still ? 0 : 1));
    gl.uniform2f(T.u("uSpin"), opening ? 0 : spinA, opening ? spinA : spinB);
    gl.uniform2f(T.u("uHueTurn"), opening ? 0 : a.fixHue ? spinA / TAU : 0, opening ? spinA / TAU : b.fixHue ? spinB / TAU : 0);
    const wa = a.wob ?? [0, 1];
    const wb = b.wob ?? [0, 1];
    gl.uniform4f(T.u("uWob"), still ? 0 : wa[0], wa[1], still ? 0 : wb[0], wb[1]);
    gl.uniform1f(T.u("uTime"), clock);
    gl.uniformMatrix4fv(T.u("uView"), false, view);
    gl.uniform4fv(T.u("uProj"), proj);
    gl.uniform2f(T.u("uRes"), main.w, main.h);
    gl.uniform3fv(T.u("uEye"), l.eye);
    gl.uniform3f(T.u("uKeyDir"), -0.38, 0.72, 0.58);
    gl.uniform1f(T.u("uW"), l.width * (aspect < 1 ? 0.82 : 1));
    gl.uniform1f(T.u("uFocus"), l.focus);
    gl.uniform1f(T.u("uAp"), l.ap + (1 - intro) * 26);
    gl.uniform4f(T.u("uMat"), l.mat[0], l.mat[1], l.mat[2], still ? 0 : l.mat[3]);
    gl.uniform3f(T.u("uTint"), l.tint[0], l.tint[1], l.tint[2] * FINISH.light * gain * smooth(clamp(intro * 1.6)));
    const passed = a.shape === "gate" ? signals.gate * 0.6 * (1 - morph) : 0;
    gl.uniform1f(T.u("uFan"), l.fan);
    gl.uniform4f(T.u("uKey"), l.key[0] + passed, l.key[1], l.key[2], l.key[3]);
    gl.uniform1f(T.u("uPulse"), l.pulse);
    gl.uniform4f(T.u("uSilk"), l.silk * (aspect < 1 ? 0.72 : 1), FINISH.rim, FINISH.pulse, FINISH.own);
    gl.bindVertexArray(strands);
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_INT, 0);
    gl.bindVertexArray(empty);

    const D = prog.dust;
    gl.useProgram(D.p);
    gl.uniformMatrix4fv(D.u("uView"), false, view);
    gl.uniform4fv(D.u("uProj"), proj);
    gl.uniform2f(D.u("uRes"), main.w, main.h);
    gl.uniform3fv(D.u("uEye"), l.eye);
    gl.uniform1f(D.u("uTime"), clock);
    gl.uniform1f(D.u("uFocus"), l.focus);
    gl.uniform1f(D.u("uAp"), l.ap * 0.7);
    gl.uniform1f(D.u("uDust"), l.dust * intro * FINISH.dust);
    gl.drawArrays(gl.POINTS, 0, aspect < 1 ? 420 : 900);
    gl.disable(gl.BLEND);

    // 3. Rastro: quanto mais rápida a rolagem, mais longa a exposição.
    const [prev, next] = flip ? [trail[0], trail[1]] : [trail[1], trail[0]];
    flip ^= 1;
    bind(next);
    gl.useProgram(prog.trail.p);
    sampler(prog.trail, "uTex", 0, main.tex);
    sampler(prog.trail, "uPrev", 1, prev.tex);
    gl.uniform1f(prog.trail.u("uKeep"), still ? 0 : Math.exp(-dt / (0.045 + rush * 0.13)));
    quad();

    // 4. Brilho. Entre duas formas, os fios se desfazem em névoa de cor e voltam ao foco na chegada.
    const loose = opening ? 1 - smooth(intro) : same ? 0 : Math.sin(Math.PI * morph);
    const spread = FINISH.spread + (FINISH.spreadLoose - FINISH.spread) * loose;
    // Soma dos níveis: espalhar mais não pode clarear a cena.
    const sum = (1 - spread ** chain.length) / (1 - spread);
    gl.useProgram(prog.down.p);
    let src: Target = next;
    for (const t of chain) {
      bind(t);
      sampler(prog.down, "uTex", 0, src.tex);
      gl.uniform2f(prog.down.u("uPx"), 1 / src.w, 1 / src.h);
      quad();
      src = t;
    }
    gl.useProgram(prog.up.p);
    gl.enable(gl.BLEND);
    for (let i = chain.length - 1; i > 0; i--) {
      bind(chain[i - 1]);
      sampler(prog.up, "uTex", 0, chain[i].tex);
      gl.uniform2f(prog.up.u("uPx"), 0.5 / chain[i].w, 0.5 / chain[i].h);
      gl.uniform1f(prog.up.u("uMix"), spread);
      quad();
    }
    gl.disable(gl.BLEND);

    // 5. Final: exposição, grão e vinheta
    bind(null);
    gl.useProgram(prog.final.p);
    sampler(prog.final, "uTex", 0, next.tex);
    sampler(prog.final, "uBloom", 1, chain[0].tex);
    gl.uniform1f(prog.final.u("uTime"), still ? 0 : time % 10);
    gl.uniform1f(prog.final.u("uGlow"), (l.glow * FINISH.halo * 0.26) / sum);
    gl.uniform1f(prog.final.u("uExposure"), l.expo * light);
    gl.uniform1f(prog.final.u("uAspect"), aspect);
    gl.uniform1f(prog.final.u("uGrain"), FINISH.grain);
    gl.uniform4f(prog.final.u("uVeil"), FINISH.veil + (FINISH.veilLoose - FINISH.veil) * loose, 1.33 / sum, FINISH.peak, FINISH.sat);
    quad();
  };

  return {
    render,
    resize,
    quality(next) {
      if (next === scale) return;
      scale = next;
      resize();
    },
    look: () => current,
    project(p, spin = 0) {
      const a = spin * TAU;
      const x = p[0] * Math.cos(a) - p[1] * Math.sin(a);
      const y = p[0] * Math.sin(a) + p[1] * Math.cos(a);
      const z = p[2];
      const vx = view[0] * x + view[4] * y + view[8] * z + view[12];
      const vy = view[1] * x + view[5] * y + view[9] * z + view[13];
      const d = -(view[2] * x + view[6] * y + view[10] * z + view[14]);
      const nx = (vx * proj[0]) / Math.max(d, 0.05) + proj[2];
      const ny = (vy * proj[1]) / Math.max(d, 0.05) + proj[3];
      return { x: (nx * 0.5 + 0.5) * cssW, y: (0.5 - ny * 0.5) * cssH, front: d > 0.1 };
    },
    dim(x) {
      light = x;
    },
    sway(x, y) {
      swayX = x;
      swayY = y;
    },
  };
}
