/**
 * Partículas vivas por cima do vídeo da abertura, desenhadas na hora e nítidas em qualquer tela.
 * Cada uma tem profundidade: as de perto são maiores, desfocadas e mexem mais com o mouse;
 * as de longe são pontinhos finos. Elas seguem o roteiro do vídeo:
 * faíscas em volta da copa, um estouro na virada da árvore e agentes calmos no fim.
 */

/** Cores do arco-íris suave da marca. */
const PALETTE: [number, number, number][] = [
  [39, 137, 181],
  [63, 174, 140],
  [120, 196, 110],
  [216, 178, 90],
  [222, 128, 72],
  [207, 106, 76],
  [201, 206, 214],
  [111, 183, 216],
];

type Mote = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  max: number;
  hue: number;
  seed: number;
};

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ramp = (x: number, a: number, b: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Um disco de luz pré-desenhado por cor, para desenhar milhares por quadro sem custo. */
function sprite(rgb: [number, number, number], soft: boolean) {
  const s = 64;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  const [r, gg, b] = rgb;
  if (soft) {
    grad.addColorStop(0, `rgba(${r},${gg},${b},0.9)`);
    grad.addColorStop(0.45, `rgba(${r},${gg},${b},0.35)`);
    grad.addColorStop(1, `rgba(${r},${gg},${b},0)`);
  } else {
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.18, `rgba(${Math.min(255, r + 90)},${Math.min(255, gg + 90)},${Math.min(255, b + 90)},0.95)`);
    grad.addColorStop(0.42, `rgba(${r},${gg},${b},0.28)`);
    grad.addColorStop(1, `rgba(${r},${gg},${b},0)`);
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, s, s);
  return c;
}

export class Motes {
  private list: Mote[] = [];
  private sharp: HTMLCanvasElement[];
  private soft: HTMLCanvasElement[];
  private w = 1;
  private h = 1;
  private dpr = 1;
  private max: number;
  private seed = 1;

  constructor(small: boolean) {
    this.max = small ? 140 : 320;
    this.sharp = PALETTE.map((c) => sprite(c, false));
    this.soft = PALETTE.map((c) => sprite(c, true));
  }

  private rnd() {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }

  resize(w: number, h: number, dpr: number) {
    this.w = w;
    this.h = h;
    this.dpr = dpr;
  }

  /**
   * Faz nascer uma partícula conforme o momento do vídeo.
   * Coordenadas em fração da tela, com o centro da árvore em (0.5, 0.42).
   */
  private spawn(v: number, burst: number) {
    const r = () => this.rnd();
    const a = r() * Math.PI * 2;
    let x: number, y: number, z: number, vx: number, vy: number, vz: number;
    if (burst > 0.3 && r() < burst) {
      // Na virada: os pontos saem de dentro da copa e vêm na direção da tela.
      const rad = 0.03 + r() * 0.12;
      x = 0.5 + Math.cos(a) * rad * 1.4;
      y = 0.5 + Math.sin(a) * rad;
      z = 0.85 + r() * 0.15;
      const s = 0.05 + r() * 0.12;
      vx = Math.cos(a) * s * 1.3;
      vy = Math.sin(a) * s - 0.02;
      vz = -(0.18 + r() * 0.3);
    } else if (v < 0.2) {
      // No começo: faíscas em volta da copa e algumas soltas no ar.
      const around = r() < 0.7;
      x = around ? 0.5 + (r() - 0.5) * 0.42 : r();
      y = around ? 0.22 + r() * 0.42 : r() * 0.8;
      z = 0.35 + r() * 0.65;
      vx = (r() - 0.5) * 0.01;
      vy = -0.006 - r() * 0.012;
      vz = 0;
    } else {
      // Depois: agentes calmos, espalhados pela tela inteira, em várias profundidades.
      x = r();
      y = r();
      z = 0.2 + r() * 0.8;
      vx = (r() - 0.5) * 0.012;
      vy = (r() - 0.5) * 0.008;
      vz = 0;
    }
    const max = 4 + r() * 6;
    this.list.push({ x, y, z, vx, vy, vz, life: 0, max, hue: Math.floor(r() * PALETTE.length), seed: r() * 100 });
  }

  /**
   * Avança e desenha um quadro.
   * v: posição no vídeo (0 a 1); aim: mouse de -1 a 1; cursor: posição do mouse em fração da tela;
   * speed: velocidade da rolagem (telas por segundo); fade: 0 apaga tudo (quando a grade assume).
   */
  frame(ctx: CanvasRenderingContext2D, dt: number, time: number, v: number, aim: [number, number], cursor: [number, number] | null, speed: number, fade: number, flow = 0, spin = 0) {
    const { w, h, dpr } = this;
    ctx.clearRect(0, 0, w, h);
    if (fade <= 0.001) return;

    // Quantas partículas cada trecho pede, e quando é estouro.
    const burst = ramp(v, 0.2, 0.3) * (1 - ramp(v, 0.5, 0.62));
    const want = Math.round(this.max * (0.35 + 0.65 * Math.max(burst, ramp(v, 0.55, 0.7))));
    const rate = burst > 0.3 ? 120 : 26;
    let budget = rate * dt;
    while (this.list.length < want && budget > 0) {
      this.spawn(v, burst);
      budget -= 1;
    }
    if (budget > 0 && this.rnd() < budget) this.spawn(v, burst);

    ctx.globalCompositeOperation = "lighter";
    const keep: Mote[] = [];
    for (const m of this.list) {
      m.life += dt;
      // Deriva lenta, com um redemoinho suave, como poeira no ar.
      const curl = Math.sin(m.y * 6 + time * 0.3 + m.seed) * 0.004 + Math.cos(m.x * 5 - time * 0.25 + m.seed) * 0.003;
      m.x += (m.vx + curl) * dt;
      m.y += (m.vy - curl * 0.6 + speed * 0.012 * (1 - m.z)) * dt;
      m.z = Math.max(0.05, m.z + m.vz * dt);

      // O cursor afasta os pontos de perto, como quem passa a mão na poeira.
      if (cursor) {
        const dx = m.x - cursor[0];
        const dy = (m.y - cursor[1]) * (h / w);
        const d2 = dx * dx + dy * dy;
        const reach = 0.012 * (1.2 - m.z);
        if (d2 < reach) {
          const push = (1 - d2 / reach) * 0.35 * dt;
          m.x += (dx / Math.sqrt(d2 + 1e-5)) * push;
          m.y += (dy / Math.sqrt(d2 + 1e-5)) * push;
        }
      }

      const out = m.x < -0.15 || m.x > 1.15 || m.y < -0.15 || m.y > 1.15 || m.life > m.max;
      if (out && this.list.length > want * 0.6) continue;
      if (out) {
        m.life = 0;
        m.x = this.rnd();
        m.y = this.rnd();
      }
      keep.push(m);

      // Perto (z pequeno) = grande, desfocado e mais deslocado pelo mouse: profundidade de verdade.
      const near = 1 - m.z;
      // Campo com profundidade, como no Dala: a rolagem leva os pontos para cima (os de perto andam mais)
      // e o campo gira em volta do centro com inércia.
      let fx = m.x;
      let fy = m.y - flow * (0.12 + near * 0.85);
      fy = ((((fy + 0.15) % 1.3) + 1.3) % 1.3) - 0.15;
      const ang = spin * (0.35 + near * 0.9);
      if (ang) {
        const cx = fx - 0.5;
        const cy = (fy - 0.45) * (h / w);
        const c = Math.cos(ang);
        const sn = Math.sin(ang);
        fx = 0.5 + cx * c - cy * sn;
        fy = 0.45 + (cx * sn + cy * c) * (w / h);
      }
      const px = (fx + aim[0] * 0.012 * (0.3 + near * 2.2)) * w;
      const py = (fy + aim[1] * 0.01 * (0.3 + near * 2.2)) * h;
      const size = (1.2 + near * near * 26) * dpr;
      const life = Math.min(1, m.life / 1.2, (m.max - m.life) / 1.5);
      const twinkle = 0.7 + 0.3 * Math.sin(time * (1.2 + (m.seed % 1.7)) + m.seed);
      const alpha = Math.max(0, life) * twinkle * fade * (near > 0.55 ? 0.32 : 0.85);
      if (alpha <= 0.01) continue;
      ctx.globalAlpha = alpha;
      // Com a rolagem rápida, os pontos de perto se esticam no sentido do movimento.
      const stretch = 1 + Math.min(4, Math.abs(speed) * 1.6 * near);
      const img = near > 0.55 ? this.soft[m.hue] : this.sharp[m.hue];
      ctx.drawImage(img, px - size / 2, py - (size * stretch) / 2, size, size * stretch);
    }
    this.list = keep;
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
}
