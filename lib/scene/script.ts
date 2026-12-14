import type { ShapeName } from "./shapes";

/**
 * O roteiro. Toda posição é medida em telas roladas: 1 é uma altura de tela.
 * Os textos (app/page.tsx) e a câmera (SHOTS) leem os mesmos números, então andam juntos.
 */
const STEP = 0.44;
const MODULE = 0.27;

export const BEAT = {
  heroOut: 0.4,
  move: 0.86,
  jet: [1.2, 1.7],
  fan: [2.04, 2.4],
  drop: [2.74, 3.08],
  people: [3.42, 3.92],
  papers: [4.4, 5.35],
  close: [5.95, 6.95],
  cycle: 7.55,
  step: STEP,
  ring: [11.0, 11.8],
  through: 12.3,
  gate: [12.95, 14.1],
  modules: 14.7,
  module: MODULE,
  phases: [17.05, 18.45],
  end: 19.2,
} as const;

export const CYCLE_END = BEAT.cycle + STEP * 7;
export const MODULES_END = BEAT.modules + MODULE * 7;

/** Telas roladas até o fim da cena presa. Depois dela, a página segue normal com o contato. */
export const TOTAL = 19.7;

type V3 = [number, number, number];
type V4 = [number, number, number, number];

export type Look = {
  /** Câmera: posição, alvo, giro e abertura em graus. */
  eye: V3;
  look: V3;
  roll: number;
  fov: number;
  /** Desloca a imagem na tela para abrir espaço ao texto (-1 a 1). */
  off: [number, number];
  /** Distância em foco e quanto o resto desfoca. */
  focus: number;
  ap: number;
  /** Fio: ambiente, luz, contorno, pulso. */
  mat: V4;
  /** Cor na superfície, cor no contorno, ganho. */
  tint: V3;
  /** Quanto o matiz varia de um fio para o outro, em fração do gradiente. */
  fan: number;
  /** Destaque: matiz, largura, quantidade, modo (0 janela, 1 preenche). */
  key: V4;
  pulse: number;
  /** Giro da forma, em voltas. */
  spin: number;
  /** Luzes do fundo: x, y, raio, força. */
  l1: V4;
  l2: V4;
  /** Matiz no centro e abertura do arco-íris, da primeira e da segunda luz. */
  hue: V4;
  /** Riscos: ângulo, frequência, velocidade, radial. */
  streak: V4;
  grey: number;
  sat: number;
  dust: number;
  glow: number;
  expo: number;
  width: number;
  /** Largura do fio na própria cena: os fios se tocam e viram trama, de perto ou de longe. */
  silk: number;
};

/**
 * Acabamento: seda iluminada, como no símbolo da marca. A silhueta fica definida, os fios viram
 * trama e o brilho abraça a forma. Vale para todas as cenas; a largura do fio (silk) é de cada uma.
 */
export const FINISH = {
  /** Vidro fosco sobre a cena (0 a 1): parada em uma forma e no meio da passagem entre duas. */
  veil: 0.4,
  veilLoose: 0.86,
  /** Até onde a luz se espalha (0 a 1), nos mesmos dois momentos. */
  spread: 0.58,
  spreadLoose: 0.78,
  /** Halo em volta da forma. */
  halo: 1.5,
  /** Luz dos fios: total, quanto é própria (não depende do lado iluminado), contorno e pulso. */
  light: 1.7,
  own: 0.9,
  rim: 0.6,
  pulse: 0.2,
  /** Luzes do fundo, teto de brilho, saturação, grão e poeira. */
  lamps: 0.55,
  peak: 0.68,
  sat: 1.04,
  grain: 0.014,
  dust: 0.12,
} as const;

export type Shot = {
  at: [number, number];
  shape: ShapeName;
  /** Giro contínuo, em voltas por segundo. */
  idle?: number;
  /** A cor fica presa no lugar enquanto a forma gira. */
  fixHue?: boolean;
  /** Balanço: amplitude e quantos fios andam juntos. */
  wob?: [number, number];
  /** Quanto os fios se soltam ao chegar nesta cena. */
  turb?: number;
  /** Cena em sete paradas: o anel gira de etapa em etapa, ou o destaque passa de módulo em módulo. */
  pace?: "spin" | "key";
  /** A câmera troca de lugar no escuro, sem percurso. */
  cut?: boolean;
  from: Partial<Look>;
  to?: Partial<Look>;
  /** Ajustes para telas em pé. */
  tall?: Partial<Look>;
  tallTo?: Partial<Look>;
};

export const BASE: Look = {
  eye: [0, 0, 4],
  look: [0, 0, 0],
  roll: 0,
  fov: 34,
  off: [0, 0],
  focus: 4,
  ap: 5,
  mat: [0.16, 0.55, 0.5, 0.5],
  tint: [0.12, 0.75, 1],
  fan: 0,
  key: [0.5, 0.08, 0, 0],
  pulse: 0.05,
  spin: 0,
  l1: [-0.7, -0.35, 0.55, 0.4],
  l2: [0.7, 0.38, 0.5, 0.4],
  hue: [0.16, 0.24, 0.7, 0.24],
  streak: [-0.32, 7, 1, 0],
  grey: 0.1,
  sat: 1,
  dust: 0.2,
  glow: 0.6,
  expo: 1,
  width: 0.95,
  silk: 0.005,
};

export const SHOTS: Shot[] = [
  {
    // Abertura: o anel como um corpo celeste, cortado pela tela.
    at: [0, 0.34],
    shape: "torus",
    idle: 0.012,
    fixHue: true,
    from: { eye: [-1.5, -1.15, 1.75], look: [0.3, 0.06, 0], roll: 0.16, fov: 37, off: [0.34, 0.1], focus: 1.72, ap: 11, mat: [0.16, 0.5, 0.5, 0.7], tint: [0.92, 0.4, 1.12], l1: [-0.25, -0.5, 0.6, 0.34], l2: [0.78, 0.42, 0.56, 0.3], hue: [0.12, 0.22, 0.74, 0.2], streak: [-0.5, 6, 1, 0], grey: 0.16, dust: 0.35, glow: 0.66 },
    to: { eye: [-1.2, -0.9, 1.5] },
    tall: { eye: [-1.75, -1.45, 2.35], look: [0.05, 0, 0], off: [0.16, 0.36], fov: 42, focus: 2.35 },
    tallTo: { eye: [-1.5, -1.2, 2.1] },
  },
  {
    // O anel se solta em riscos de luz.
    at: [BEAT.move - 0.02, BEAT.move],
    shape: "trails",
    turb: 0.28,
    from: { eye: [-1.4, 0.15, 3.4], look: [0.3, 0.05, 0], off: [0, 0.1], focus: 3.2, ap: 22, mat: [0.5, 0.4, 0.2, 1.1], tint: [0.78, 0.2, 0.95], fan: 0.5, pulse: 0.22, l1: [-0.6, 0.02, 0.55, 0.46], l2: [0.65, 0.12, 0.5, 0.46], hue: [0.2, 0.28, 0.7, 0.24], streak: [0.02, 12, 9, 0], grey: 0.32, dust: 0.3, glow: 0.8, silk: 0.006 },
  },
  {
    at: [...BEAT.jet],
    shape: "jet",
    turb: 0.16,
    from: { eye: [2.75, 0.95, 2.95], look: [0.1, 0.12, 0], fov: 37, off: [-0.04, 0.3], focus: 3.9, ap: 9, mat: [0.12, 0.62, 0.85, 0.8], tint: [0.62, 0.95, 1.55], pulse: 0.2, l1: [-0.62, 0.12, 0.42, 0.58], l2: [0.6, 0.2, 0.4, 0.56], hue: [0.18, 0.28, 0.62, 0.26], streak: [0.06, 13, 7, 0], grey: 0.42, dust: 0.25, width: 1.12, silk: 0.0026 },
    to: { eye: [0.75, 2.05, 3.5] },
    tall: { eye: [6.6, 2.4, 4.6], off: [0, 0.34], focus: 8.2 },
    tallTo: { eye: [4.6, 4.4, 6.4], focus: 8.9 },
  },
  {
    at: [...BEAT.fan],
    shape: "fan",
    idle: 0.045,
    turb: 0.12,
    from: { eye: [-1.75, 0.35, 3.85], look: [0, 0, 0], fov: 37, off: [0, 0.24], focus: 4, ap: 10, mat: [0.1, 0.58, 0.78, 0.5], tint: [0.62, 0.9, 1.3], l1: [-0.5, 0.2, 0.42, 0.5], l2: [0.52, 0.1, 0.42, 0.5], hue: [0.2, 0.3, 0.63, 0.26], streak: [0.5, 8, 3, 0], grey: 0.42, silk: 0.0028 },
    to: { eye: [0.45, 0.12, 3.9] },
    tall: { eye: [-1.9, 0.4, 5.3], off: [0, 0.32], focus: 5.6 },
    tallTo: { eye: [0.6, 0.2, 5.4] },
  },
  {
    at: [...BEAT.drop],
    shape: "drop",
    turb: 0.16,
    from: { eye: [0.25, 0.8, 4.35], look: [0, -0.1, 0], fov: 37, off: [0, 0.22], focus: 4.1, ap: 12, mat: [0.1, 0.5, 0.95, 1.2], tint: [0.66, 0.9, 1.25], pulse: -0.12, l1: [-0.35, -0.25, 0.42, 0.6], l2: [0.4, 0.35, 0.4, 0.58], hue: [0.22, -0.24, 0.66, -0.22], streak: [1.45, 9, 4, 0], grey: 0.4, silk: 0.0032 },
    to: { eye: [-0.35, 0.55, 4.15] },
    tall: { eye: [0.3, 0.95, 5.6], off: [0, 0.32], focus: 5.3 },
  },
  {
    at: [...BEAT.people],
    shape: "people",
    turb: 0.14,
    from: { eye: [-1.35, 0.12, 5.5], look: [0, 0, -0.2], fov: 35, off: [0, 0.2], focus: 5.3, ap: 14, mat: [0.12, 0.66, 0.85, 0.35], tint: [0.62, 0.95, 1.05], l1: [-0.6, 0.05, 0.42, 0.54], l2: [0.6, 0.12, 0.42, 0.54], hue: [0.17, 0.27, 0.64, 0.25], streak: [0.02, 10, 3, 0], grey: 0.42, silk: 0.0022 },
    to: { eye: [0.95, 0.16, 5.15] },
    tall: { eye: [-1.9, 0.2, 9.2], off: [0, 0.3], focus: 9 },
    tallTo: { eye: [1.2, 0.25, 8.9] },
  },
  {
    // A cor some: sobra o trabalho em volta do trabalho.
    at: [...BEAT.papers],
    shape: "papers",
    wob: [0.05, 2],
    turb: 0.22,
    from: { eye: [0.15, 0, 3.5], look: [0, 0, -2], fov: 46, off: [0, 0.08], focus: 4.2, ap: 17, mat: [0.75, 0, 0.1, 0.12], tint: [0, 0, 0.84], pulse: 0.03, l1: [-0.5, 0.3, 0.6, 0.18], l2: [0.5, -0.2, 0.6, 0.14], hue: [0.04, 0.2, 0.74, 0.2], streak: [-0.42, 8, 1.2, 0], grey: 0.64, sat: 0, dust: 0.3, glow: 0.45, silk: 0.0024 },
    to: { eye: [-0.15, 0, 1.7], focus: 3.3 },
  },
  {
    // Os papéis entram no anel e a cor volta.
    at: [...BEAT.close],
    shape: "torus",
    idle: 0.02,
    fixHue: true,
    turb: 0.34,
    from: { eye: [-1.6, -1.85, 4.25], look: [0, 0, 0], fov: 34, off: [0, 0.26], focus: 4.6, ap: 10, mat: [0.14, 0.5, 0.45, 0.9], tint: [0.95, 0.3, 1.12], l1: [-0.45, -0.1, 0.5, 0.2], l2: [0.45, 0.25, 0.46, 0.24], hue: [0.14, 0.22, 0.75, 0.18], streak: [-0.4, 7, 1.5, 0], grey: 0.2, glow: 0.66 },
    to: { eye: [-1.15, -1.4, 4.1] },
    tall: { eye: [-2.1, -2.3, 5.8], off: [0, 0.34], focus: 6.2 },
    tallTo: { eye: [-1.6, -1.8, 5.8] },
  },
  {
    // O ciclo: o anel sobe como um horizonte e cada etapa passa pelo topo.
    at: [BEAT.cycle, CYCLE_END],
    shape: "cycle",
    pace: "spin",
    turb: 0.04,
    from: { eye: [-0.35, 1.15, 3.95], look: [0, 0.78, 0], roll: 0, fov: 37, off: [0.24, -0.22], focus: 3.4, ap: 14, mat: [0.12, 0.5, 0.6, 1], tint: [0.94, 0.4, 1.3], key: [0.5, 0.07, 0.58, 0], pulse: 0.09, l1: [-0.15, 0.4, 0.42, 0.36], l2: [0.6, -0.1, 0.46, 0.4], hue: [0.2, 0.26, 0.74, 0.2], streak: [0.08, 9, 3, 0], grey: 0.3 },
    tall: { eye: [-0.2, 1.5, 4.9], look: [0, 0.72, 0], off: [0, 0.1], focus: 4.3 },
  },
  {
    // A volta fecha: o anel inteiro, de frente, com o texto no vão.
    at: [...BEAT.ring],
    shape: "cycle",
    from: { eye: [0, 0, 3.15], look: [0, 0, 0], roll: 0, fov: 38, off: [0, 0], focus: 2.9, ap: 12, mat: [0.14, 0.5, 0.45, 1.2], tint: [0.95, 0.3, 1.05], key: [0.5, 0.085, 0, 0], pulse: 0.12, spin: 1, l1: [-0.5, -0.1, 0.46, 0.22], l2: [0.5, 0.1, 0.46, 0.22], hue: [0.14, 0.22, 0.7, 0.22], streak: [0, 7, 2, 0.6], grey: 0.14, glow: 0.66 },
    to: { eye: [0, 0, 1.72], focus: 1.5, streak: [0, 7, 5, 1] },
    tall: { eye: [0, 0, 4.4], focus: 4.1 },
    tallTo: { eye: [0, 0, 1.75], focus: 1.5 },
  },
  {
    // A câmera atravessa o anel e a luz toma a tela.
    at: [BEAT.through - 0.05, BEAT.through],
    shape: "cycle",
    from: { eye: [0, 0, -0.42], look: [0, 0, -4], fov: 46, focus: 1.2, ap: 20, mat: [0.14, 0.5, 0.45, 1], tint: [0.95, 0.3, 1], spin: 1.05, l1: [-0.42, -0.12, 0.56, 1], l2: [0.44, 0.14, 0.54, 1], hue: [0.14, 0.3, 0.68, 0.28], streak: [0, 6, 10, 1], grey: 0.2, glow: 0.8 },
  },
  {
    // O ponto de aprovação: a luz chega e espera.
    at: [...BEAT.gate],
    shape: "gate",
    cut: true,
    from: { eye: [-0.8, 0.3, 4.3], look: [0, 0, 0], fov: 37, off: [0.42, -0.14], focus: 4.2, ap: 13, mat: [0.6, 0.3, 0.2, 1.2], tint: [0.94, 0.2, 1], fan: 0.1, key: [0.5, 0.03, 1, 1], pulse: 0.1, l1: [-0.6, -0.1, 0.44, 0.36], l2: [0.75, 0.1, 0.36, 0.26], hue: [0.14, 0.22, 0.68, 0.22], streak: [0.03, 11, 5, 0], grey: 0.32, silk: 0.004 },
    to: { eye: [-0.35, 0.18, 4.05] },
    tall: { eye: [-0.3, 0.2, 6.4], off: [0, 0.3], focus: 6.3 },
  },
  {
    // Sete módulos, uma base.
    at: [BEAT.modules, MODULES_END],
    shape: "network",
    pace: "key",
    turb: 0.12,
    from: { eye: [0, 0, 4.75], look: [0, 0, 0], fov: 37, off: [0.02, -0.14], focus: 4.75, ap: 9, mat: [0.6, 0.3, 0.2, 1.4], tint: [0.95, 0.1, 1.05], fan: 0.05, key: [0.07, 0.07, 0.72, 0], pulse: 0.13, l1: [-0.5, 0.1, 0.42, 0.28], l2: [0.42, -0.05, 0.42, 0.34], hue: [0.16, 0.24, 0.7, 0.2], streak: [0.1, 8, 2, 0], grey: 0.3, silk: 0.0035 },
    tall: { eye: [0.72, 0, 8.2], look: [0.72, 0, 0], off: [0, 0.16], focus: 8.2 },
  },
  {
    // Diagnóstico, construção, operação: do fio solto ao ritmo.
    at: [...BEAT.phases],
    shape: "timeline",
    turb: 0.14,
    from: { eye: [-0.3, 0.3, 4.75], look: [0, 0, 0], fov: 37, off: [0, 0.14], focus: 4.7, ap: 12, mat: [0.4, 0.5, 0.35, 1.2], tint: [0.94, 0.2, 1.1], fan: 0.05, key: [0.26, 0.06, 1, 1], pulse: 0.1, l1: [-0.62, 0.05, 0.4, 0.32], l2: [0.6, 0.15, 0.42, 0.38], hue: [0.14, 0.24, 0.74, 0.18], streak: [0.02, 11, 4, 0], grey: 0.32, silk: 0.0045 },
    to: { eye: [0.3, 0.2, 4.6], key: [1.1, 0.06, 1, 1] },
    tall: { eye: [-1.75, 0.4, 5.4], look: [-1.6, 0, 0], off: [0, 0.16], focus: 5.4 },
    tallTo: { eye: [1.75, 0.3, 5.4], look: [1.6, 0, 0], key: [1.1, 0.06, 1, 1] },
  },
  {
    // O mesmo anel do começo. O círculo fecha.
    at: [BEAT.end, TOTAL - 0.1],
    shape: "torus",
    idle: 0.014,
    fixHue: true,
    turb: 0.3,
    from: { eye: [-1.4, -1.55, 3.95], look: [0, 0, 0], fov: 34, off: [0, 0.2], focus: 4.2, ap: 10, mat: [0.16, 0.5, 0.45, 0.9], tint: [0.95, 0.3, 1.15], l1: [-0.5, -0.2, 0.52, 0.2], l2: [0.5, 0.25, 0.52, 0.24], hue: [0.14, 0.22, 0.75, 0.18], streak: [-0.4, 6, 1, 0], grey: 0.2, glow: 0.66 },
    tall: { eye: [-1.9, -2, 5.2], off: [0, 0.3], focus: 5.6 },
  },
  {
    // Contato: a câmera recua e o anel vira fundo.
    at: [TOTAL + 0.75, 999],
    shape: "torus",
    idle: 0.014,
    fixHue: true,
    from: { eye: [-2.1, -1.5, 3.2], look: [0.1, 0.1, 0], roll: 0.2, fov: 37, off: [0.1, 0.5], focus: 3, ap: 20, mat: [0.12, 0.45, 0.45, 0.6], tint: [0.95, 0.3, 0.5], l1: [-0.55, -0.35, 0.5, 0.22], l2: [0.6, 0.35, 0.5, 0.24], hue: [0.14, 0.24, 0.75, 0.18], streak: [-0.5, 6, 1, 0], grey: 0.2, glow: 0.56 },
    tall: { eye: [-2.4, -1.8, 4.2], off: [0.1, 0.6], focus: 3.6 },
  },
];
