import { AURORA as STOPS } from "./palette";
import { POINTS } from "./shapes";

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2DArray;
const float TAU = 6.28318530718;
`;

/** O gradiente é circular: depois da brasa, volta ao petróleo. */
const vec = ([, r, g, b]: (typeof STOPS)[number]) => `vec3(${[r, g, b].map((v) => v.toFixed(3)).join(", ")})`;
const AURORA = `
vec3 aurora(float s) {
  s = fract(s);
  vec3 c = ${vec(STOPS[0])};
${STOPS.slice(1)
  .map((stop, i) => `  c = mix(c, ${vec(stop)}, smoothstep(${STOPS[i][0].toFixed(3)}, ${stop[0].toFixed(3)}, s));`)
  .join("\n")}
  return c;
}`;

const NOISE = `
float hash13(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(mix(hash13(i), hash13(i + vec3(1,0,0)), f.x), mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), f.x), mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { return noise(p) * .55 + noise(p * 2.03 + 7.1) * .28 + noise(p * 4.1 + 3.7) * .17; }`;

export const QUAD_VS = `${HEAD}
out vec2 vUv;
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vUv = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

/**
 * Fundo: duas luzes embaçadas, riscadas como em uma foto de longa exposição.
 * Cada cena só muda a posição, o matiz e a direção delas; nunca há troca de fundo.
 */
export const BACK_FS = `${HEAD}
in vec2 vUv; out vec4 o;
uniform float uTime, uAspect, uGrey, uSat;
uniform vec4 uL1, uL2;       // x, y, raio, força
uniform vec4 uHue;           // matiz no centro e abertura do arco-íris em cada luz
uniform vec4 uStreak;        // ângulo, frequência, velocidade, radial
${AURORA}${NOISE}
void main() {
  vec2 uv = (vUv - .5) * vec2(uAspect, 1.);
  float c = cos(uStreak.x), s = sin(uStreak.x);
  vec2 q = mat2(c, -s, s, c) * uv;
  float r = length(uv) + .05;
  vec2 d = uv / r;
  float t = uTime * .05;

  // Riscos: ruído muito esticado na direção do movimento. No modo radial, correm do centro para fora.
  float lin = fbm(vec3(q.x * .55 - t * uStreak.z, q.y * uStreak.y, t * .35));
  float rad = fbm(vec3(log(r) * .7 - t * uStreak.z * 1.6, d * uStreak.y * .55));
  // No centro do modo radial os riscos se juntariam em um ponto; ali eles viram um clarão liso.
  rad = mix(.62, rad, smoothstep(.06, .34, r));
  float streak = mix(lin, rad, uStreak.w);
  float fine = mix(noise(vec3(q.x * 1.1 - t * uStreak.z * 1.7, q.y * uStreak.y * 4.5, 2.)), mix(.5, noise(vec3(log(r) * 1.4 - t * uStreak.z * 2., d * uStreak.y * 2.4)), smoothstep(.06, .4, r)), uStreak.w);
  float cloud = fbm(vec3(uv * 1.15 + vec2(t * .5, -t * .3), t * .6));

  // Entre um risco e outro, preto.
  float band = pow(smoothstep(.34, .80, streak), 1.35) * (.62 + .62 * fine);
  band = mix(band, smoothstep(.16, .92, streak) * (.8 + .4 * fine), uStreak.w);
  vec2 w = (cloud - .5) * vec2(.5, .36);

  vec2 p1 = uv - uL1.xy + w, p2 = uv - uL2.xy - w;
  float f1 = exp(-pow(length(p1) / uL1.z, 1.7)) * uL1.w;
  float f2 = exp(-pow(length(p2) / uL2.z, 1.7)) * uL2.w;
  // Arco-íris embaçado: o matiz muda de um risco para o outro, na ordem do gradiente.
  vec2 lane = vec2(-s, c);
  float h1 = uHue.x + uHue.y * (dot(p1, lane) / uL1.z + (cloud - .5) * .8);
  float h2 = uHue.z + uHue.w * (dot(p2, lane) / uL2.z + (cloud - .5) * .8);
  vec3 rays = aurora(h1) * f1 + aurora(h2) * f2;
  // No modo radial ele acompanha o ângulo, com as mesmas cores do anel que a câmera atravessa.
  float around = exp(-pow(abs(r - .46) / .5, 1.8)) * (uL1.w + uL2.w) * .5;
  vec3 wheel = mix(aurora(-.25 - atan(uv.y, uv.x) / TAU), vec3(.62), smoothstep(.3, .04, r));
  rays = mix(rays, wheel * around, uStreak.w);

  vec3 col = rays * band;
  float luma = dot(col, vec3(.3, .55, .15));
  col = mix(vec3(luma), col, uSat);
  // Cinza riscado, nos espaços que a cor deixa.
  float gap = 1. - .75 * smoothstep(.02, .3, max(col.r, max(col.g, col.b)));
  col += vec3(.65, .66, .68) * uGrey * gap * pow(streak, 3.1) * (.45 + 1.1 * fine) * smoothstep(1.25, .1, length(uv * vec2(.72, 1.)));
  o = vec4(col, 1.);
}`;

/** Fios: fitas voltadas para a câmera, que alargam e perdem força quando saem de foco. */
export const THREAD_VS = `${HEAD}
uniform sampler2DArray uPos, uNor;
uniform int uA, uB;
uniform float uM, uStag, uTurb, uTime, uW, uFocus, uAp;
uniform vec2 uSpin, uHueTurn;
uniform vec4 uWob;           // amplitude e fios por grupo, de A e de B
uniform mat4 uView;
uniform vec3 uEye, uKeyDir;
uniform vec4 uProj;          // escala x, escala y, deslocamento na tela
uniform vec2 uRes;
uniform vec4 uMat;           // ambiente, luz, contorno, pulso
uniform vec3 uTint;          // cor na superfície, cor no contorno, ganho
uniform float uFan;          // quanto o matiz varia de um fio para o outro
uniform vec4 uKey;           // matiz em destaque, largura, quantidade, modo (0 janela, 1 preenche)
uniform float uPulse;        // velocidade do pulso
out vec3 vCol; out float vSide;
${AURORA}
const int LAST = ${POINTS - 1};
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }

struct Pt { vec3 p; vec3 n; float a; float h; };

Pt fetch(int layer, int i, int j, float spin, float turn, vec2 wob) {
  vec4 a = texelFetch(uPos, ivec3(i, j, layer), 0), b = texelFetch(uNor, ivec3(i, j, layer), 0);
  float c = cos(spin), s = sin(spin);
  mat2 R = mat2(c, s, -s, c);
  a.xy = R * a.xy; b.xy = R * b.xy;
  if (wob.x > 0.) {
    float g = floor(float(j) / wob.y);
    a.xyz += wob.x * vec3(sin(uTime * .31 + g * 1.7), sin(uTime * .27 + g * 2.9), sin(uTime * .22 + g * 4.1));
  }
  return Pt(a.xyz, b.xyz, a.w, turn == 0. ? b.w : fract(b.w - turn));
}

Pt thread(int i, int j) {
  float u = float(i) / float(LAST), r = hash(float(j));
  Pt A = fetch(uA, i, j, uSpin.x, uHueTurn.x, uWob.xy);
  if (uM <= 0.) return A;
  Pt B = fetch(uB, i, j, uSpin.y, uHueTurn.y, uWob.zw);
  float m = clamp(uM * (1. + uStag) - uStag * mix(r, u, .5), 0., 1.);
  m = m * m * (3. - 2. * m);
  Pt P;
  P.p = mix(A.p, B.p, m); P.n = mix(A.n, B.n, m); P.a = mix(A.a, B.a, m); P.h = mix(A.h, B.h, m);
  // No meio da transformação os fios se soltam e flutuam antes de achar a forma seguinte.
  float k = sin(3.14159 * m) * uTurb;
  vec3 q = P.p * .85 + r * 5. + vec3(0., 0., uTime * .12);
  P.p += k * vec3(sin(q.y * 1.7 + q.z) + .6 * cos(q.z * 2.3), sin(q.z * 1.5 + q.x * 1.3) + .6 * cos(q.x * 2.1), sin(q.x * 1.6 + q.y) + .6 * cos(q.y * 1.9)) * (.5 + r);
  return P;
}

vec3 toScreen(vec3 p) {
  vec3 q = (uView * vec4(p, 1.)).xyz;
  float d = max(-q.z, .06);
  return vec3(q.xy * uProj.xy / d + uProj.zw, -q.z);
}

void main() {
  int id = gl_VertexID, side = id & 1, i = (id >> 1) % ${POINTS}, j = (id >> 1) / ${POINTS};
  int i0 = min(i, LAST - 1);
  Pt a = thread(i0, j), b = thread(i0 + 1, j);
  Pt P = a; if (i == LAST) P = b;
  vec3 s0 = toScreen(a.p), s1 = toScreen(b.p), s = toScreen(P.p);
  vec2 dir = (s1.xy - s0.xy) * uRes;
  dir = length(dir) > 1e-4 ? normalize(dir) : vec2(1., 0.);

  float unit = uRes.y / 900.;
  float depth = s.z;
  float blur = min(uAp * abs(depth - uFocus) / max(depth, .12), 64.);
  float width = (uW + blur) * unit;
  vec2 ndc = s.xy + vec2(-dir.y, dir.x) * (side == 0 ? -1. : 1.) * width * 2. / uRes;
  gl_Position = vec4(ndc, 0., 1.);
  vSide = side == 0 ? -1. : 1.;

  vec3 V = normalize(uEye - P.p);
  float solid = smoothstep(.1, .5, length(P.n));
  vec3 N = normalize(P.n + 1e-5);
  float f = dot(N, V);
  float front = mix(1., smoothstep(-.25, .5, f) * .94 + .06, solid);
  float rim = mix(.3, pow(1. - abs(f), 2.2), solid);
  float light = mix(.55, max(dot(N, uKeyDir), 0.), solid);

  float L = front * (uMat.x + uMat.y * light) + uMat.z * rim * (.25 + .75 * front);
  float tint = clamp(uTint.x + uTint.y * rim, 0., 1.);
  vec3 silver = vec3(.80, .81, .83);
  vec3 hue = aurora(P.h + uFan * (hash(float(j) + 11.) - .5));
  vec3 col = mix(silver, hue * 1.35, tint) * L;

  // Pulso: um ponto de luz que percorre cada fio. É o dado andando.
  float ph = fract(float(i) / float(LAST) - uTime * uPulse + hash(float(j) + 3.) * 5.);
  float pulse = exp(-(1. - ph) * 26.) + .5 * exp(-ph * 300.);
  col += mix(vec3(1.), hue * 1.6, .55) * pulse * uMat.w * front;

  // Destaque por matiz: uma janela (etapa, módulo) ou preenchimento (até onde a luz chegou).
  float dh = abs(P.h - uKey.x);
  float window = exp(-pow(min(dh, 1. - dh) / uKey.y, 2.));
  float fill = smoothstep(uKey.y, -uKey.y, P.h - uKey.x);
  float key = mix(mix(.2, 1.75, window), mix(.14, 1.25, fill), uKey.w);
  col *= mix(1., key, uKey.z);

  float keep = pow(uW * unit / max(width, .001), .74);
  float near = smoothstep(.14, .5, depth);
  vCol = col * P.a * keep * near * uTint.z;
}`;

export const THREAD_FS = `${HEAD}
in vec3 vCol; in float vSide; out vec4 o;
void main() { o = vec4(vCol * exp(-vSide * vSide * 4.2), 1.); }`;

/** Poeira fina no ar: dá profundidade e revela o foco da câmera. */
export const DUST_VS = `${HEAD}
uniform mat4 uView; uniform vec4 uProj; uniform vec2 uRes; uniform vec3 uEye;
uniform float uTime, uFocus, uAp, uDust;
out float vA; out float vH;
vec3 h3(float n) { return fract(sin(vec3(n, n + 17.3, n + 41.9) * vec3(12.9898, 78.233, 39.425)) * 43758.5453); }
void main() {
  vec3 h = h3(float(gl_VertexID));
  vec3 box = vec3(9., 6., 8.);
  vec3 p = h * box + vec3(uTime * .05, uTime * .022 * (h.x - .3), uTime * .03);
  p = mod(p - uEye + box * .5, box) - box * .5 + uEye;
  vec3 q = (uView * vec4(p, 1.)).xyz; float d = -q.z;
  gl_Position = d < .1 ? vec4(2., 2., 0., 1.) : vec4(q.xy * uProj.xy / d + uProj.zw, 0., 1.);
  float blur = min(uAp * abs(d - uFocus) / max(d, .12), 26.);
  float size = (1.3 + h.y * 1.1 + blur) * uRes.y / 900.;
  gl_PointSize = size * 2.;
  vA = uDust * (.25 + h.z) * pow(1.6 / (1.6 + blur), 1.25) * smoothstep(.1, .8, d) * smoothstep(5., 2.5, d) * (.6 + .4 * sin(uTime * (.4 + h.x) + h.y * 40.));
  vH = h.x;
}`;

export const DUST_FS = `${HEAD}
in float vA; in float vH; out vec4 o;
${AURORA}
void main() { vec2 p = gl_PointCoord * 2. - 1.; float r = dot(p, p); if (r > 1.) discard; o = vec4(mix(vec3(.8, .86, .95), aurora(vH * .9) * 1.4, .45) * vA * smoothstep(1., .55, r), 1.); }`;

export const COPY_FS = `${HEAD}
in vec2 vUv; out vec4 o; uniform sampler2D uTex;
void main() { o = vec4(texture(uTex, vUv).rgb, 1.); }`;

/** Longa exposição: o quadro anterior demora a apagar, e o movimento vira rastro. */
export const TRAIL_FS = `${HEAD}
in vec2 vUv; out vec4 o; uniform sampler2D uTex, uPrev; uniform float uKeep;
void main() {
  vec3 now = texture(uTex, vUv).rgb, old = texture(uPrev, vUv).rgb;
  o = vec4(max(now, old * uKeep), 1.);
}`;

export const DOWN_FS = `${HEAD}
in vec2 vUv; out vec4 o; uniform sampler2D uTex; uniform vec2 uPx;
void main() {
  vec3 c = texture(uTex, vUv).rgb * 4.;
  c += texture(uTex, vUv + uPx * vec2(-1., -1.)).rgb + texture(uTex, vUv + uPx * vec2(1., -1.)).rgb;
  c += texture(uTex, vUv + uPx * vec2(-1., 1.)).rgb + texture(uTex, vUv + uPx * vec2(1., 1.)).rgb;
  o = vec4(c / 8., 1.);
}`;

export const UP_FS = `${HEAD}
in vec2 vUv; out vec4 o; uniform sampler2D uTex; uniform vec2 uPx; uniform float uMix;
void main() {
  vec3 c = vec3(0.);
  c += texture(uTex, vUv + uPx * vec2(-2., 0.)).rgb + texture(uTex, vUv + uPx * vec2(2., 0.)).rgb;
  c += texture(uTex, vUv + uPx * vec2(0., -2.)).rgb + texture(uTex, vUv + uPx * vec2(0., 2.)).rgb;
  c += 2. * (texture(uTex, vUv + uPx * vec2(-1., 1.)).rgb + texture(uTex, vUv + uPx * vec2(1., 1.)).rgb);
  c += 2. * (texture(uTex, vUv + uPx * vec2(-1., -1.)).rgb + texture(uTex, vUv + uPx * vec2(1., -1.)).rgb);
  o = vec4(c / 12. * uMix, 1.);
}`;

export const FINAL_FS = `${HEAD}
in vec2 vUv; out vec4 o;
uniform sampler2D uTex, uBloom; uniform float uTime, uGlow, uExposure, uAspect, uGrain;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec2 c = vUv - .5;
  // Aberração cromática discreta nas bordas, como em lente.
  vec2 off = c * dot(c, c) * .006;
  vec3 col = vec3(texture(uTex, vUv + off).r, texture(uTex, vUv).g, texture(uTex, vUv - off).b);
  col += texture(uBloom, vUv).rgb * uGlow;
  col *= uExposure * smoothstep(1.15, .25, length(c * vec2(min(uAspect, 1.5) * .72, .95)));

  // Comprime a luz sem lavar o matiz; só o brilho mais forte caminha para o branco.
  float m = max(col.r, max(col.g, col.b));
  float lit = 1. - exp(-m * 1.25);
  col = mix(col * (lit / max(m, 1e-4)), 1. - exp(-col * 1.25), .2 + .6 * smoothstep(.9, 2.6, m));
  // Pouca luz vira preto e grafite, muita luz vira cor. Ouro e laranja pedem mais luz que o azul:
  // na penumbra eles virariam mostarda e marrom, que não são da paleta.
  float warm = clamp((col.r - col.b) / max(lit, 1e-3), 0., 1.);
  float y = dot(col, vec3(.3, .55, .15));
  col = mix(vec3(y) * vec3(.97, .99, 1.05), col, mix(.22, 1.18, smoothstep(.05, mix(.32, .44, warm), lit)));
  col = max(col, 0.) * smoothstep(0., mix(.16, .42, warm), lit) * mix(1., 1.12, smoothstep(.35, .7, lit));

  float g = hash(gl_FragCoord.xy + fract(uTime) * 311.) - .5;
  col += g * (uGrain * (.35 + sqrt(max(col, vec3(0.)))) + .006);
  o = vec4(col, 1.);
}`;
