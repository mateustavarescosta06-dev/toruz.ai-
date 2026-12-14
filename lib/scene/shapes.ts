/**
 * As formas da cena. Todas usam os mesmos 128 fios com 256 pontos cada, então qualquer forma
 * pode virar outra: o fio 12 do torus é o fio 12 do avião, do papel e da linha do tempo.
 *
 * Cada ponto guarda posição, brilho, normal e matiz (0 a 1 na ordem do gradiente Aurora).
 */

export const THREADS = 128;
export const POINTS = 256;
export const STAGES = 7;
export const TUBE = 0.54;

const TAU = Math.PI * 2;

type V3 = [number, number, number];
type Point = { p: V3; n?: V3; a?: number; h?: number };
type Put = (fn: (u: number, i: number) => Point) => void;
export type Shape = { pos: Float32Array; nor: Float32Array };

const { sin, cos, PI, abs, min, max, sqrt, pow, floor, hypot } = Math;
const clamp = (x: number, a = 0, b = 1) => min(b, max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const fract = (x: number) => x - floor(x);

/** Aleatório com semente: a cena é igual em toda visita. */
function random(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Interpola uma tabela [posição, valores...] ordenada pela primeira coluna. */
function table(rows: number[][], x: number): number[] {
  if (x <= rows[0][0]) return rows[0].slice(1);
  for (let i = 1; i < rows.length; i++) {
    if (x <= rows[i][0]) {
      const t = smooth(rows[i - 1][0], rows[i][0], x);
      return rows[i].slice(1).map((v, k) => mix(rows[i - 1][k + 1], v, t));
    }
  }
  return rows[rows.length - 1].slice(1);
}

function build(draw: (put: Put) => void): Shape {
  const pos = new Float32Array(THREADS * POINTS * 4);
  const nor = new Float32Array(THREADS * POINTS * 4);
  let j = 0;
  draw((fn) => {
    if (j >= THREADS) return;
    for (let i = 0; i < POINTS; i++) {
      const { p, n, a = 1, h = 0.5 } = fn(i / (POINTS - 1), i);
      const k = (j * POINTS + i) * 4;
      pos.set([p[0], p[1], p[2], a], k);
      nor.set([n?.[0] ?? 0, n?.[1] ?? 0, n?.[2] ?? 0, h], k);
    }
    j++;
  });
  // Fios que sobram acompanham os outros, apagados, para não riscarem a tela na transformação.
  for (let k = j; k < THREADS; k++) {
    const from = (k % j) * POINTS * 4;
    pos.copyWithin(k * POINTS * 4, from, from + POINTS * 4);
    nor.copyWithin(k * POINTS * 4, from, from + POINTS * 4);
    for (let i = 0; i < POINTS; i++) pos[(k * POINTS + i) * 4 + 3] = 0;
  }
  return { pos, nor };
}

/* ------------------------------------------------------------------ torus */

/** Matiz pelo ângulo do anel, como no símbolo: petróleo embaixo e à esquerda, ouro no topo, brasa à direita. */
const ringHue = (angle: number) => fract(-0.25 - angle / TAU);

export const stageAngle = (k: number) => PI / 2 - (k / STAGES) * TAU;
export const stageHue = (k: number) => fract(0.5 + k / STAGES);

const torusPoint = (angle: number, v: number, tube = TUBE): Point => ({
  p: [(1 + tube * cos(v)) * cos(angle), (1 + tube * cos(v)) * sin(angle), tube * sin(v)],
  n: [cos(v) * cos(angle), cos(v) * sin(angle), sin(v)],
  h: ringHue(angle),
});

/** O símbolo: fios que dão três voltas no tubo enquanto percorrem o anel. */
const torus = () =>
  build((put) => {
    for (let j = 0; j < THREADS; j++) put((u) => torusPoint(u * TAU, 3 * u * TAU + (j / THREADS) * TAU));
  });

/** O mesmo anel com um colar em cada etapa do ciclo. */
const cycle = () =>
  build((put) => {
    const threads = THREADS - STAGES * 2;
    for (let j = 0; j < threads; j++) put((u) => torusPoint(u * TAU, 3 * u * TAU + (j / threads) * TAU));
    for (let k = 0; k < STAGES; k++) {
      for (const side of [-1, 1]) {
        put((u) => ({ ...torusPoint(stageAngle(k) + side * 0.018, u * TAU, TUBE * 1.07), a: 5, h: stageHue(k) }));
      }
    }
  });

/* ----------------------------------------------------------------- rastros */

/** Luz em longa exposição: riscos quase paralelos, com profundidade. */
const trails = () =>
  build((put) => {
    const r = random(7);
    for (let j = 0; j < THREADS; j++) {
      const y = (r() + r() + r() - 1.5) * 1.5;
      const z = (r() + r() - 1) * 2.6;
      const phase = r() * TAU;
      const a = 0.25 + r() * r() * 1.1;
      const start = -7 + r() * 5;
      const length = 5 + r() * 8;
      put((u) => {
        const x = start + u * length;
        return { p: [x, y * (0.7 + 0.05 * x) + 0.09 * sin(x * 0.8 + phase), z], a: a * sin(u * PI), h: clamp(0.5 + x * 0.09) };
      });
    }
  });

/* ------------------------------------------------------------------- avião */

function jet() {
  return build((put) => {
    const R = 0.2;
    const body = (t: number, th: number, grow = 1): Point => {
      let r = R;
      let y = 0;
      if (t < 0.2) {
        const u = t / 0.2;
        r = R * pow(sin((PI / 2) * u), 0.72);
        y = -0.05 * (1 - u) * (1 - u);
      }
      if (t > 0.6) {
        const u = (t - 0.6) / 0.4;
        r = R * (1 - 0.9 * pow(u, 1.75));
        y = 0.15 * pow(u, 1.7);
      }
      r *= grow;
      // O dorso desce no para-brisa e deixa o nariz mais fino, como em um jato executivo.
      const brow = th > 0 && th < PI ? 1 - 0.2 * sin(th) * (1 - smooth(0.05, 0.17, t)) : 1;
      return { p: [1.8 - t * 3.6, y + r * 1.05 * sin(th) * brow, r * cos(th)], n: [t < 0.2 ? 0.6 * (1 - t / 0.2) : 0, sin(th), cos(th)], h: 0.06 + t * 0.86 };
    };

    for (let k = 0; k < 34; k++) put((u) => ({ ...body(pow(u, 1.35), ((k + 0.5) / 34) * TAU), a: 0.72 }));
    for (let k = 0; k < 14; k++) put((u) => ({ ...body(0.05 + (k / 13) * 0.9, u * TAU), a: 0.42 }));

    // Janelas e para-brisa
    for (const side of [0, 1]) {
      const flip = (th: number) => (side ? PI - th : th);
      for (let k = 0; k < 6; k++) {
        put((u) => ({ ...body(0.25 + k * 0.052 + 0.0125 * cos(u * TAU), flip(0.36 + 0.17 * sin(u * TAU)), 1.012), a: 1.7 }));
      }
      put((u) => {
        const c = [[0.088, 0.62], [0.128, 0.52], [0.15, 0.92], [0.122, 1.42], [0.098, 1.42], [0.088, 0.62]];
        const s = u * (c.length - 1);
        const i = min(c.length - 2, floor(s));
        return { ...body(mix(c[i][0], c[i + 1][0], s - i), flip(mix(c[i][1], c[i + 1][1], s - i)), 1.012), a: 1.5 };
      });
    }

    // Perfil de aerofólio: c vai de 0 a 1 pela corda, up é +1 no extradorso e -1 no intradorso.
    const foil = (c: number, thick: number) => 5 * thick * (0.2969 * sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c * c * c - 0.1036 * c * c * c * c);

    const wing = (side: number, s: number, c: number, up: number): Point => {
      const flat = min(s, 0.93) / 0.93;
      const tip = max(0, s - 0.93) / 0.07;
      const z = 0.15 + flat * 1.6 + tip * 0.05;
      const chord = mix(mix(0.92, 0.3, pow(flat, 0.8)), 0.15, tip);
      const lead = 0.5 - flat * 1.0 - tip * 0.26;
      const y = -0.13 + flat * 0.11 + pow(tip, 1.3) * 0.27;
      const lift = up * foil(c, 0.11) * chord;
      return { p: [lead - c * chord, y + lift * (1 - tip * 0.8), side * (z - lift * tip * 0.8)], n: [0.1, up, side * tip], h: clamp(0.3 + (c * chord - lead) * 0.34 + flat * 0.12) };
    };
    for (const side of [1, -1]) {
      for (let k = 0; k < 9; k++) {
        const s = k < 7 ? (k / 6) * 0.92 : k === 7 ? 0.965 : 1;
        put((u) => {
          const w = u * 2;
          return { ...wing(side, s, w < 1 ? 1 - w : w - 1, w < 1 ? 1 : -1), a: 0.62 };
        });
      }
      for (const [c, up, a] of [[0, 1, 1.5], [0.28, 1, 0.5], [0.56, 1, 0.5], [0.8, 1, 0.45], [1, 1, 1.2]]) put((u) => ({ ...wing(side, u, c, up), a }));
    }

    // Motores na cauda
    for (const side of [1, -1]) {
      const pod = (t: number, th: number): Point => {
        const r = t < 0.35 ? mix(0.104, 0.128, smooth(0, 0.35, t)) : mix(0.128, 0.072, smooth(0.35, 1, t));
        return { p: [-0.6 - t * 0.68, 0.12 + r * sin(th), side * (0.345 + r * cos(th))], n: [0, sin(th), cos(th)], h: 0.66 + t * 0.16 };
      };
      for (const t of [0, 0.12, 0.6, 1]) put((u) => ({ ...pod(t, u * TAU), a: t === 0 ? 1.7 : 0.8 }));
      for (let k = 0; k < 6; k++) put((u) => ({ ...pod(u, (k / 6) * TAU), a: 0.6 }));
    }

    // Deriva e estabilizador em T
    const fin = (s: number, c: number, side: number): Point => {
      const chord = mix(0.56, 0.34, s);
      return { p: [-1.2 - s * 0.42 - c * chord, 0.17 + s * 0.6, side * foil(c, 0.09) * chord], n: [0, 0, side], h: 0.8 + c * 0.14 };
    };
    for (let k = 0; k < 5; k++) {
      put((u) => {
        const w = u * 2;
        return { ...fin(k / 4, w < 1 ? 1 - w : w - 1, w < 1 ? 1 : -1), a: 0.7 };
      });
    }
    for (const c of [0, 0.5, 1]) put((u) => ({ ...fin(u, c, 1), a: c === 0.5 ? 0.45 : 1.3 }));

    const tail = (s: number, c: number, up: number): Point => {
      const q = abs(s);
      const chord = mix(0.36, 0.17, q);
      return { p: [-1.58 - q * 0.26 - c * chord, 0.78 + up * foil(c, 0.09) * chord, s * 0.62], n: [0, up, 0], h: 0.86 + c * 0.1 };
    };
    for (let k = 0; k < 8; k++) {
      put((u) => {
        const w = u * 2;
        return { ...tail((k / 7) * 2 - 1, w < 1 ? 1 - w : w - 1, w < 1 ? 1 : -1), a: 0.6 };
      });
    }
    for (const c of [0, 1]) put((u) => ({ ...tail(u * 2 - 1, c, 1), a: 1.4 }));
  });
}

/* ------------------------------------------------------------------- peça */

/** Fan de motor visto de frente: a peça que tem a mesma forma do símbolo. */
const fan = () =>
  build((put) => {
    const blades = 22;
    const blade = (k: number, s: number, c: number): Point => {
      const r = mix(0.21, 0.985, s);
      const sweep = 0.62 * s - 0.5 * s * s + 0.12 * sin(s * PI);
      const th = (k / blades) * TAU + sweep + c * mix(0.34, 0.235, s);
      return { p: [r * cos(th), r * sin(th), 0.1 - c * mix(0.26, 0.1, s)], n: [0.35 * -sin(th), 0.35 * cos(th), 1], h: 0.06 + s * 0.8 };
    };
    for (let k = 0; k < blades; k++) {
      put((u) => ({ ...blade(k, u, 0), a: 1.35 }));
      put((u) => ({ ...blade(k, u, 0.5), a: 0.5 }));
      put((u) => ({ ...blade(k, u, 1), a: 0.8 }));
    }
    const cone = (s: number, th: number): Point => ({ p: [0.21 * s * cos(th), 0.21 * s * sin(th), 0.36 - 0.25 * pow(s, 1.5)], n: [cos(th) * 0.7, sin(th) * 0.7, 0.7], h: 0.04 + s * 0.1 });
    put((u) => ({ ...cone(u, u * TAU * 2.3), a: 2 }));
    put((u) => ({ ...cone(u, u * TAU * 2.3 + 0.2), a: 1.4 }));
    for (let k = 1; k <= 4; k++) put((u) => ({ ...cone(k / 4, u * TAU), a: 0.7 }));

    const lip = (t: number, th: number): Point => {
      // t: 0 na parede interna, 0.5 na borda de entrada, 1 na carenagem externa
      const a = t * PI;
      const r = 1.145 - 0.135 * cos(a) + (t > 0.5 ? (t - 0.5) * 0.12 : 0);
      const z = t < 0.5 ? mix(-0.28, 0.4, sin(a)) : mix(-0.75, 0.4, sin(a));
      return { p: [r * cos(th), r * sin(th), z], n: [-cos(a) * cos(th), -cos(a) * sin(th), sin(a)], h: fract(0.3 + th / TAU) };
    };
    for (let k = 0; k < 44; k++) put((u) => ({ ...lip(u, (k / 44) * TAU), a: 0.5 }));
    for (const t of [0, 0.16, 0.32, 0.5, 0.64, 0.78, 0.9, 1]) put((u) => ({ ...lip(t, u * TAU), a: t === 0.5 ? 1.7 : 0.8 }));
  });

/* ------------------------------------------------------------- combustível */

const drop = () =>
  build((put) => {
    const surf = (t: number, th: number): Point => {
      const r = 0.86 * sin(t) * pow(sin(t / 2), 1.35);
      const y = 1.02 * cos(t) + 0.1;
      return { p: [r * cos(th), y, r * sin(th)], n: [cos(th) * 0.9, -cos(t) * 0.6, sin(th) * 0.9], h: clamp(0.52 - (y - 0.1) * 0.5) };
    };
    for (let k = 0; k < 46; k++) put((u) => ({ ...surf(u * PI, (k / 46) * TAU), a: 0.75 }));
    for (let k = 0; k < 26; k++) put((u) => ({ ...surf(0.35 + (k / 25) * 2.6, u * TAU), a: 0.5 }));
    // Fio que cai de cima e ondas embaixo
    const r = random(31);
    for (let k = 0; k < 16; k++) {
      const th = r() * TAU;
      const d = 0.012 + r() * 0.03;
      put((u) => ({ p: [d * cos(th + u * 9) * (1 - u * 0.7), 1.1 + (1 - u) * 3.2, d * sin(th + u * 9) * (1 - u * 0.7)], a: 0.9 * u, h: 0.08 }));
    }
    for (let k = 0; k < 40; k++) {
      const q = 0.16 + pow(k / 39, 1.25) * 3.4;
      put((u) => ({ p: [q * cos(u * TAU), -1.22 + 0.035 * cos(q * 7.5) * Math.exp(-q * 0.5), q * sin(u * TAU)], a: 1.05 * Math.exp(-q * 0.62), h: clamp(0.5 + 0.5 * cos(u * TAU)) }));
    }
  });

/* ----------------------------------------------------------------- pessoas */

/** Três pessoas andando, enroladas em fio como bobinas. */
const people = () =>
  build((put) => {
    type Bone = { path: V3[]; r: number[][] };
    const person = (x: number, z: number, face: number, stride: number, scale: number, hue: number) => {
      const place = (p: V3, n: V3, a: number): Point => {
        const c = cos(face);
        const s = sin(face);
        const turn = (v: V3): V3 => [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
        const q = turn(p);
        return { p: [x + q[0] * scale, (q[1] - 0.9) * scale, z + q[2] * scale], n: turn(n), a, h: clamp(hue + (1 - p[1] / 1.76) * 0.42) };
      };
      // Tronco e cabeça: seções elípticas pela altura [y, meia largura, meia profundidade, avanço]
      const torso = [[0.835, 0.04, 0.05, 0], [0.875, 0.135, 0.1, 0], [0.96, 0.168, 0.122, -0.01], [1.07, 0.142, 0.1, 0], [1.2, 0.158, 0.112, 0.012], [1.32, 0.188, 0.122, 0.016], [1.4, 0.192, 0.104, 0.008], [1.447, 0.145, 0.084, 0], [1.485, 0.062, 0.06, 0], [1.535, 0.053, 0.058, 0.008]];
      const coil = (from: number, to: number, turns: number, phase: number, size: (y: number) => number[], a: number) =>
        put((u) => {
          const y = mix(from, to, u);
          const [rx, rz, fwd] = size(y);
          const th = u * turns * TAU + phase;
          return place([rx * cos(th), y, fwd + rz * sin(th)], [cos(th) / max(rx, 0.02) * 0.1, 0, sin(th) / max(rz, 0.02) * 0.1], a);
        });
      for (let k = 0; k < 12; k++) coil(0.835, 1.535, 6, (k / 12) * TAU, (y) => table(torso, y), 0.75);
      for (let k = 0; k < 5; k++) {
        coil(1.525, 1.765, 7, (k / 5) * TAU, (y) => {
          const q = sqrt(max(0, 1 - pow((y - 1.645) / 0.12, 2)));
          return [0.077 * q, 0.095 * q, 0.018];
        }, 0.85);
      }
      const limb = (bone: Bone, threads: number, turns: number) => {
        const seg = bone.path.length - 1;
        const at = (u: number): V3 => {
          const s = clamp(u) * seg;
          const i = min(seg - 1, floor(s));
          const t = s - i;
          return [0, 1, 2].map((k) => mix(bone.path[i][k], bone.path[i + 1][k], t)) as V3;
        };
        for (let k = 0; k < threads; k++) {
          put((u) => {
            const c = at(u);
            const a = at(u - 0.03);
            const b = at(u + 0.03);
            const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
            const l = hypot(...d) || 1;
            // Dois eixos perpendiculares ao osso; o osso nunca fica paralelo ao eixo x.
            const e1: V3 = [1 - (d[0] * d[0]) / (l * l), (-d[0] * d[1]) / (l * l), (-d[0] * d[2]) / (l * l)];
            const e2: V3 = [(d[1] * e1[2] - d[2] * e1[1]) / l, (d[2] * e1[0] - d[0] * e1[2]) / l, (d[0] * e1[1] - d[1] * e1[0]) / l];
            const [rad] = table(bone.r, u);
            const th = u * turns * TAU + (k / threads) * TAU;
            const n = [0, 1, 2].map((m) => e1[m] * cos(th) + e2[m] * sin(th)) as V3;
            // Pés e mãos têm voltas mais juntas; menos brilho para não virarem manchas.
            return place([c[0] + n[0] * rad, c[1] + n[1] * rad, c[2] + n[2] * rad], n, 0.75 * (1 - 0.6 * smooth(0.64, 0.74, u)));
          });
        }
      };
      for (const side of [1, -1]) {
        const swing = side * stride;
        const thigh = swing * 0.42;
        const bend = swing > 0 ? 0.1 : 0.62 * abs(stride);
        const hip: V3 = [side * 0.085, 0.935, 0];
        const knee: V3 = [side * 0.085, 0.935 - 0.455 * cos(thigh), 0.455 * sin(thigh)];
        const shin = thigh - bend;
        const ankle: V3 = [side * 0.08, knee[1] - 0.42 * cos(shin), knee[2] + 0.42 * sin(shin)];
        const toe: V3 = [side * 0.085, ankle[1] - 0.05 - 0.04 * cos(shin), ankle[2] + 0.18];
        limb({ path: [hip, knee, ankle, toe], r: [[0, 0.03], [0.05, 0.078], [0.1, 0.088], [0.3, 0.062], [0.36, 0.056], [0.47, 0.058], [0.66, 0.036], [0.76, 0.044], [0.95, 0.034], [1, 0.012]] }, 8, 12);
        const arm = -swing * 0.5;
        const shoulder: V3 = [side * 0.19, 1.428, 0];
        const elbow: V3 = [side * 0.25, 1.428 - 0.3 * cos(arm), 0.3 * sin(arm)];
        const fore = arm + 0.42;
        const wrist: V3 = [side * 0.25, elbow[1] - 0.25 * cos(fore), elbow[2] + 0.25 * sin(fore)];
        const hand: V3 = [side * 0.24, wrist[1] - 0.12 * cos(fore), wrist[2] + 0.12 * sin(fore)];
        limb({ path: [shoulder, elbow, wrist, hand], r: [[0, 0.008], [0.06, 0.044], [0.12, 0.052], [0.3, 0.037], [0.45, 0.037], [0.66, 0.024], [0.82, 0.034], [1, 0.012]] }, 4, 14);
      }
    };
    person(0, 0.35, 0.35, 1, 1.12, 0.04);
    person(-1.15, -0.55, 0.5, -0.85, 1.12, 0.3);
    person(1.12, -0.85, 0.2, 0.8, 1.12, 0.55);
  });

/* ------------------------------------------------------------------ papéis */

/** Notas, cotações e planilhas soltas: cada folha usa dois fios, um no contorno e um no conteúdo. */
const papers = () =>
  build((put) => {
    const r = random(19);
    const sheets = THREADS / 2;
    for (let s = 0; s < sheets; s++) {
      const layer = s / sheets;
      const th = s * 2.39996;
      const rad = 0.35 + pow(layer, 0.62) * 2.9;
      const center: V3 = [rad * cos(th) * 1.25, rad * sin(th) * 0.72 + (r() - 0.5) * 0.3, 0.9 - r() * 4.6 + (layer < 0.2 ? -0.6 : 0)];
      const [ax, ay, az] = [(r() - 0.5) * 1.5, (r() - 0.5) * 1.7, (r() - 0.5) * 0.9];
      const bend = (r() - 0.5) * 0.5;
      const size = 0.46 + r() * 0.16;
      const spot = (x: number, y: number): { p: V3; n: V3 } => {
        // x e y de -1 a 1 na folha A4, com uma leve curva de papel
        const q: V3 = [x * 0.5 * size, y * 0.707 * size, bend * (x * x - 0.3) * size * 0.5];
        const rot = (v: V3): V3 => {
          let [a, b, c] = v;
          [b, c] = [b * cos(ax) - c * sin(ax), b * sin(ax) + c * cos(ax)];
          [a, c] = [a * cos(ay) + c * sin(ay), -a * sin(ay) + c * cos(ay)];
          [a, b] = [a * cos(az) - b * sin(az), a * sin(az) + b * cos(az)];
          return [a, b, c];
        };
        const w = rot(q);
        return { p: [center[0] + w[0], center[1] + w[1], center[2] + w[2]], n: [0, 0, 0] };
      };
      const hue = clamp(0.5 + center[0] * 0.16);
      put((u) => {
        const w = (u * 4) % 4;
        const e = w - floor(w);
        const [x, y] = u >= 1 ? [-1, 1] : w < 1 ? [mix(-1, 1, e), 1] : w < 2 ? [1, mix(1, -1, e)] : w < 3 ? [mix(1, -1, e), -1] : [-1, mix(-1, 1, e)];
        return { ...spot(x, y), a: 1.15, h: hue };
      });
      // Conteúdo: linhas de texto, planilha ou nota com total. Os retornos de linha ficam apagados.
      const lines: [number, number, number, number][] = [];
      const kind = s % 3;
      if (kind === 0) {
        lines.push([-0.78, 0.8, 0.1, 0.8]);
        for (let k = 0; k < 11; k++) lines.push([-0.78, 0.56 - k * 0.125, k % 4 === 3 ? -0.1 + r() * 0.4 : 0.55 + r() * 0.23, 0.56 - k * 0.125]);
      } else if (kind === 1) {
        for (let k = 0; k <= 8; k++) lines.push([-0.8, 0.72 - k * 0.18, 0.8, 0.72 - k * 0.18]);
        for (let k = 0; k <= 4; k++) lines.push([-0.8 + k * 0.4, 0.72, -0.8 + k * 0.4, -0.72]);
      } else {
        lines.push([-0.78, 0.8, -0.2, 0.8], [0.3, 0.8, 0.78, 0.8]);
        for (let k = 0; k < 7; k++) lines.push([-0.78, 0.46 - k * 0.14, 0.1 + r() * 0.2, 0.46 - k * 0.14], [0.48, 0.46 - k * 0.14, 0.78, 0.46 - k * 0.14]);
        lines.push([0.2, -0.72, 0.78, -0.72], [0.2, -0.78, 0.78, -0.78]);
      }
      const per = floor(POINTS / lines.length);
      put((_, i) => {
        const k = min(lines.length - 1, floor(i / per));
        const t = i - k * per;
        const [x0, y0, x1, y1] = lines[k];
        const e = clamp((t - 1) / (per - 3));
        return { ...spot(mix(x0, x1, e), mix(y0, y1, e)), a: t === 0 || t >= per - 1 ? 0 : 0.72, h: hue };
      });
    }
  });

/* ----------------------------------------------------- ponto de aprovação */

/** Feixe que chega até uma passagem estreita no centro e segue depois dela. */
const gate = () =>
  build((put) => {
    const r = random(43);
    for (let j = 0; j < THREADS; j++) {
      const th = r() * TAU;
      const d = sqrt(r());
      const wide = 0.42 + r() * 0.5;
      const phase = r() * TAU;
      put((u) => {
        const x = -6 + u * 12;
        const open = smooth(0.5, 4.2, abs(x));
        const w = mix(0.15, wide, open) * d;
        const sway = 0.1 * open * sin(x * 0.9 + phase);
        return { p: [x, w * sin(th) * 0.8 + sway, w * cos(th) * 1.1], a: (0.35 + 0.75 * (1 - open)) * smooth(0, 0.12, u) * smooth(1, 0.88, u), h: u };
      });
    }
  });

/* ----------------------------------------------------------------- módulos */

export const MODULES = 7;
export const moduleOrigin = (k: number): V3 => [-1.62, 1.02 - (k / (MODULES - 1)) * 2.04, 0];
export const HUB: V3 = [1.16, 0, 0];
export const HUB_RADIUS = 0.8;

/** Sete correntes, uma por módulo, que entram na mesma base. */
const network = () =>
  build((put) => {
    const r = random(57);
    const each = floor(THREADS / MODULES);
    for (let k = 0; k < MODULES; k++) {
      const [x0, y0] = moduleOrigin(k);
      for (let t = 0; t < each; t++) {
        const lane = (t / (each - 1)) * 2 - 1;
        const radius = HUB_RADIUS + lane * 0.12 + (r() - 0.5) * 0.04;
        // Cada corrente entra no anel pelo lado esquerdo, no ângulo da sua altura.
        const enter = PI - (y0 / 1.02) * 0.95;
        const depth = (r() - 0.5) * 0.5;
        const split = 0.5;
        put((u) => {
          if (u < split) {
            const s = u / split;
            const ex = HUB[0] + radius * cos(enter);
            const ey = HUB[1] + radius * sin(enter);
            // Tangente no sentido horário, para a corrente encostar no anel sem quina.
            const tx = sin(enter);
            const ty = -cos(enter);
            const reach = 0.7;
            const bez = (a: number, b: number, c: number, d: number) => {
              const q = 1 - s;
              return q * q * q * a + 3 * q * q * s * b + 3 * q * s * s * c + s * s * s * d;
            };
            return {
              p: [bez(x0, x0 + 1.0, ex - tx * reach, ex), bez(y0 + lane * 0.035, y0 + lane * 0.07, ey - ty * reach, ey), depth * sin(s * PI) + lane * 0.1],
              a: (0.4 + 0.6 * r0(k, t)) * smooth(0, 0.05, s),
              h: (k + 0.5) / MODULES,
            };
          }
          const s = (u - split) / (1 - split);
          const th = enter - s * TAU * 1.15;
          const q = radius - s * 0.1 * (0.5 + lane * 0.5);
          return { p: [HUB[0] + q * cos(th), HUB[1] + q * sin(th), lane * 0.1 * cos(s * 9)], a: (0.4 + 0.6 * r0(k, t)) * (1 - s * s), h: (k + 0.5) / MODULES };
        });
      }
    }
  });
const r0 = (k: number, t: number) => fract(sin(k * 91.7 + t * 37.3) * 4375.5);

/* ---------------------------------------------------------- linha do tempo */

/**
 * Diagnóstico: fios soltos que entram em foco. Construção: pulsos iguais, um por ciclo de duas semanas.
 * Operação: um tubo regular que segue para fora da tela e, no fim, se curva e volta a ser o torus.
 */
const timeline = () =>
  build((put) => {
    const r = random(71);
    for (let j = 0; j < THREADS; j++) {
      const th = (j / THREADS) * TAU;
      const p1 = r() * TAU;
      const p2 = r() * TAU;
      const amp = (r() - 0.5) * 2;
      put((u) => {
        const x = -4.4 + u * 9.6;
        const loose = 1 - smooth(-2.5, -0.86, x);
        const steady = smooth(0.8, 1.35, x);
        const chaosY = amp * 0.62 + 0.3 * sin(x * 2.1 + p1) + 0.2 * sin(x * 4.3 + p2);
        const chaosZ = 0.6 * sin(x * 1.6 + p2);
        const wave = sin(((x + 0.86) / 1.72) * PI * 3);
        const pulse = 0.015 + 0.25 * pow(wave * wave + 0.012, 0.38);
        const rad = mix(pulse, 0.22, steady);
        const turn = th + x * mix(0.4, 2.1, steady);
        const k = loose * loose * (3 - 2 * loose);
        const solid = max(0, 1 - loose * 2.5);
        return { p: [x, mix(rad * sin(turn), chaosY, k), mix(rad * cos(turn), chaosZ, k)], n: [0, sin(turn) * solid, cos(turn) * solid], a: mix(0.95, 0.5, loose), h: clamp((x + 2.7) / 5.5) * 0.94 };
      });
    }
  });

/** A ordem define a camada de cada forma na textura. */
export const SHAPES = { torus, trails, jet, fan, drop, people, papers, cycle, gate, network, timeline };
export type ShapeName = keyof typeof SHAPES;
export const SHAPE_NAMES = Object.keys(SHAPES) as ShapeName[];
