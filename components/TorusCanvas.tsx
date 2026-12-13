"use client";

import { useEffect, useRef } from "react";
import { stepAngle, torusState, TUBE } from "@/lib/torus";

const LINES = 60;
const SEGMENTS = 240;

const VERTEX = `
attribute vec3 a; // posição no anel (0..1), fio (0..1), lado da fita (-1 ou 1)
uniform vec2 uRes, uCenter;
uniform float uUnit, uWidth, uFlow;
uniform vec2 uTilt;
varying float vU, vSide, vFront;
const float TAU = 6.28318530718;
const float TUBE = ${TUBE};

vec3 turn(vec3 p) {
  float cx = cos(uTilt.x), sx = sin(uTilt.x), cy = cos(uTilt.y), sy = sin(uTilt.y);
  p = vec3(p.x, p.y * cx - p.z * sx, p.y * sx + p.z * cx);
  return vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);
}
vec2 project(float u) {
  float ang = u * TAU, v = 3.0 * ang + a.y * TAU + uFlow;
  vec3 p = turn(vec3((1.0 + TUBE * cos(v)) * cos(ang), (1.0 + TUBE * cos(v)) * sin(ang), TUBE * sin(v)));
  return p.xy * (6.0 / (6.0 - p.z)) * uUnit;
}
void main() {
  float ang = a.x * TAU, v = 3.0 * ang + a.y * TAU + uFlow;
  vec2 here = project(a.x);
  vec2 dir = normalize(project(a.x + 0.002) - here + vec2(1e-5));
  vec2 pos = uCenter + here + vec2(-dir.y, dir.x) * a.z * uWidth;
  vU = a.x;
  vSide = a.z;
  vFront = turn(vec3(cos(v) * cos(ang), cos(v) * sin(ang), sin(v))).z;
  gl_Position = vec4(pos / uRes * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `
precision highp float;
uniform float uReveal, uFocus, uFocusAmount, uAlpha;
varying float vU, vSide, vFront;

vec3 aurora(float s) {
  vec3 petroleo = vec3(.16, .62, .84), jade = vec3(.36, .68, .63), ouro = vec3(.74, .59, .22);
  vec3 ambar = vec3(.80, .42, .16), brasa = vec3(.80, .29, .11);
  vec3 c = mix(petroleo, jade, smoothstep(.24, .39, s));
  c = mix(c, ouro, smoothstep(.37, .52, s));
  c = mix(c, ambar, smoothstep(.52, .68, s));
  c = mix(c, brasa, smoothstep(.66, .82, s));
  return mix(c, petroleo, smoothstep(.91, 1.0, s));
}
void main() {
  // A abertura desenha os fios a partir da base do anel, até o círculo fechar.
  float s = fract(-0.25 - vU);
  if (s > uReveal) discard;
  float front = smoothstep(-0.55, 0.85, vFront);
  float light = mix(0.13, 0.86, front);
  float d = abs(fract(vU - uFocus + 0.5) - 0.5);
  float near = exp(-d * d / 0.0042);
  light *= mix(1.0, 0.34 + 1.5 * near, uFocusAmount);
  light *= smoothstep(1.0, 0.25, abs(vSide)) * uAlpha;
  vec3 c = aurora(s) * light;
  gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));
}`;

function compile(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

function buildMesh() {
  const vertices = new Float32Array(LINES * (SEGMENTS + 1) * 2 * 3);
  const indices = new Uint16Array(LINES * SEGMENTS * 6);
  let v = 0;
  let k = 0;
  for (let line = 0; line < LINES; line++) {
    for (let i = 0; i <= SEGMENTS; i++) {
      const base = v / 3;
      vertices.set([i / SEGMENTS, line / LINES, -1, i / SEGMENTS, line / LINES, 1], v);
      v += 6;
      if (i < SEGMENTS) {
        indices.set([base, base + 1, base + 2, base + 1, base + 3, base + 2], k);
        k += 6;
      }
    }
  }
  return { vertices, indices };
}

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Um único torus para a página inteira. Ele ocupa as caixas marcadas com data-torus
 * ("hero", "cycle" e "close") e, entre a abertura e o ciclo, gira até ficar de frente.
 */
export function TorusCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
    const program = gl && compile(gl);
    if (!canvas || !gl || !program) {
      document.documentElement.dataset.torus = "estatico";
      return;
    }

    const box = (name: string) => document.querySelector<HTMLElement>(`[data-torus="${name}"]`);
    const anchors = { hero: box("hero"), cycle: box("cycle"), close: box("close") };
    if (!anchors.hero || !anchors.cycle || !anchors.close) return;
    const { hero, cycle, close } = anchors;

    const { vertices, indices } = buildMesh();
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    const attribute = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute, 3, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);

    const u = (name: string) => gl.getUniformLocation(program, name);
    const loc = {
      res: u("uRes"), center: u("uCenter"), unit: u("uUnit"), width: u("uWidth"), flow: u("uFlow"), tilt: u("uTilt"),
      reveal: u("uReveal"), focus: u("uFocus"), focusAmount: u("uFocusAmount"), alpha: u("uAlpha"),
    };

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    let frame = 0;
    let last = performance.now();
    let flow = 0;
    let reveal = calm.matches ? 1 : 0;
    let focus = stepAngle(torusState.step);
    let drawn = true;

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      // Segue o relógio mesmo com poucos quadros por segundo; o teto evita um salto ao voltar para a aba.
      const dt = Math.min((now - last) / 1000, 0.5);
      last = now;

      const vh = window.innerHeight;
      const a = hero.getBoundingClientRect();
      const b = cycle.getBoundingClientRect();
      const c = close.getBoundingClientRect();
      const atClose = c.top < vh && c.bottom > 0;
      const visible = atClose || b.bottom > -vh * 0.2;
      if (!visible) {
        if (drawn) gl.clear(gl.COLOR_BUFFER_BIT);
        drawn = false;
        return;
      }
      drawn = true;

      // 0 com a abertura no lugar, 1 quando a caixa do ciclo chega ao centro da tela.
      const travel = b.top + b.height / 2 - (a.top + a.height / 2);
      const progress = clamp((vh / 2 - (a.top + a.height / 2)) / travel);
      const p = atClose ? 0 : ease(progress);
      const from = atClose ? c : a;
      const x = lerp(from.left + from.width / 2, b.left + b.width / 2, p);
      const y = lerp(from.top + from.height / 2, b.top + b.height / 2, p);
      const size = lerp(from.width, b.width, p);

      if (calm.matches) {
        reveal = 1;
      } else {
        flow += dt * 0.11;
        reveal = Math.min(1, reveal + dt / 1.9);
      }
      const target = stepAngle(torusState.step);
      let delta = (target - focus) % (Math.PI * 2);
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      focus += calm.matches ? delta : delta * (1 - Math.exp(-dt * 5));

      const face = clamp((p - 0.15) / 0.75);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(loc.res, canvas.width, canvas.height);
      gl.uniform2f(loc.center, x * dpr, canvas.height - y * dpr);
      gl.uniform1f(loc.unit, (size / 2 / (1 + TUBE)) * dpr * lerp(0.94, 1, p));
      gl.uniform1f(loc.width, Math.max(0.8, Math.min(1.15, size / 560)) * dpr);
      gl.uniform1f(loc.flow, flow);
      gl.uniform2f(loc.tilt, lerp(-0.42, 0, ease(face)), lerp(-0.3, 0, ease(face)));
      gl.uniform1f(loc.reveal, 1 - Math.pow(1 - reveal, 3) + (reveal === 1 ? 0.01 : 0));
      gl.uniform1f(loc.focus, focus / (Math.PI * 2));
      gl.uniform1f(loc.focusAmount, clamp((p - 0.7) / 0.3));
      // No meio do caminho há texto por cima: o desenho recua.
      gl.uniform1f(loc.alpha, 1 - 0.72 * Math.sin(Math.PI * p));
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    };
    frame = requestAnimationFrame(draw);

    const lost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      document.documentElement.dataset.torus = "estatico";
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
    };
  }, []);

  return <canvas ref={ref} className="torus-canvas" aria-hidden="true" />;
}
