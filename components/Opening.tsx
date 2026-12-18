"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Quadros pré-renderizados da abertura, em /public/abertura/v2: "d" em 16:9, "m" recortado ao centro para telas em pé. */
const COUNT = 242;
const BASE = "/abertura/v2";
const src = (set: string, i: number) => `${BASE}/${set}/${String(i).padStart(3, "0")}.webp`;

/** Até onde a rolagem é do vídeo; depois dele, os pontos assentam na grade. */
const VIDEO_END = 0.84;

/** Cores da marca, as do arco-íris suave do símbolo. */
const HUES = ["#2789b5", "#3fae8c", "#d8b25a", "#cf6a4c", "#c9ced6", "#6fb7d8"];

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ramp = (x: number, a: number, b: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Ordem de carga: primeiro quadros espaçados, depois os do meio. Cedo já dá para rolar a cena inteira. */
function order() {
  const seen = new Set<number>();
  const out: number[] = [];
  for (const step of [24, 8, 4, 2, 1]) {
    for (let i = 0; i < COUNT; i += step) if (!seen.has(i)) (seen.add(i), out.push(i));
  }
  if (!seen.has(COUNT - 1)) out.splice(1, 0, COUNT - 1);
  return out;
}

/** Ponto de luz que sai de um lugar qualquer da rede e assenta num canto da grade. */
type Dot = { x0: number; y0: number; gx: number; gy: number; hue: string; phase: number; delay: number };

/**
 * A abertura: a árvore sobre o torus vira para baixo, se desfaz em pontos e os pontos viram agentes.
 * Um vídeo pré-renderizado, quadro a quadro, que a rolagem avança e volta (a técnica do Terminal).
 * No fim, os agentes assentam numa grade de ladrilhos escuros, e a página branca sobe por cima.
 */
export function Opening({ children }: { children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const gridRef = useRef<HTMLCanvasElement>(null);
  const copy = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = section.current;
    const stage = view.current;
    const cv = canvas.current;
    const gv = gridRef.current;
    const text = copy.current;
    if (!box || !stage || !cv || !gv || !text) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d", { alpha: false });
    const gx = gv.getContext("2d");
    if (!ctx || !gx) return;

    const set = window.matchMedia("(max-aspect-ratio: 1/1)").matches ? "m" : "d";
    const frames: (HTMLImageElement | null)[] = new Array(COUNT).fill(null);
    let alive = true;
    let dirty = true;
    let shown: HTMLImageElement | null = null;

    const queue = order();
    const pull = () => {
      const i = queue.shift();
      if (i === undefined || !alive) return;
      const img = new Image();
      img.decoding = "async";
      img.src = src(set, i);
      img.decode().then(
        () => {
          if (!alive) return;
          frames[i] = img;
          dirty = true;
          pull();
        },
        () => pull(),
      );
    };
    for (let k = 0; k < 6; k++) pull();

    const nearest = (i: number) => {
      for (let d = 0; d < COUNT; d++) {
        if (frames[i - d]) return frames[i - d];
        if (frames[i + d]) return frames[i + d];
      }
      return null;
    };

    let w = 0;
    let h = 0;
    let dpr = 1;
    let tile = 100;
    let cols = 0;
    let rows = 0;
    let dots: Dot[] = [];

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.round(stage.clientWidth * dpr);
      h = Math.round(stage.clientHeight * dpr);
      cv.width = gv.width = w;
      cv.height = gv.height = h;
      ctx.imageSmoothingQuality = "high";
      // Ladrilhos de uns 6% da largura, como no Terminal.
      tile = Math.max(64 * dpr, Math.round(w / 17));
      cols = Math.ceil(w / tile) + 1;
      rows = Math.ceil(h / tile) + 1;
      const n = Math.round(cols * rows * 0.16);
      let seed = 7;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      dots = Array.from({ length: n }, () => ({
        x0: rnd() * w,
        y0: h * (0.35 + rnd() * 0.65),
        gx: Math.floor(rnd() * cols),
        gy: Math.floor(rnd() * rows),
        hue: HUES[Math.floor(rnd() * HUES.length)],
        phase: rnd() * Math.PI * 2,
        delay: rnd() * 0.5,
      }));
      dirty = true;
    };

    const progress = () => {
      const range = box.offsetHeight - window.innerHeight;
      return range > 0 ? clamp((window.scrollY - box.offsetTop) / range) : 0;
    };

    const draw = (img: HTMLImageElement) => {
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    };

    /** A grade: ladrilhos de cantos arredondados, contornados de leve; os pontos acendem os vizinhos. */
    const paintGrid = (k: number, time: number) => {
      gx.clearRect(0, 0, w, h);
      if (k <= 0) return;
      const ox = (w - cols * tile) / 2 + tile / 2;
      const oy = (h - rows * tile) / 2 + tile / 2;
      const gap = tile * 0.09;
      const r = tile * 0.16;
      const lit = new Float32Array(cols * rows);
      const settle = ramp(k, 0.2, 1);
      const pos = dots.map((d) => {
        const t = ramp(settle, d.delay * 0.6, d.delay * 0.6 + 0.4);
        const tx = ox + d.gx * tile - tile / 2;
        const ty = oy + d.gy * tile - tile / 2;
        return { x: d.x0 + (tx - d.x0) * t, y: d.y0 + (ty - d.y0) * t, t, d };
      });
      for (const p of pos) {
        if (p.t < 0.5) continue;
        for (let j = -1; j <= 0; j++)
          for (let i = -1; i <= 0; i++) {
            const c = p.d.gx + i;
            const rr = p.d.gy + j;
            if (c >= 0 && c < cols && rr >= 0 && rr < rows) lit[rr * cols + c] += 0.4 * p.t;
          }
      }
      gx.lineWidth = Math.max(1, dpr);
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const a = (0.05 + Math.min(0.3, lit[j * cols + i] * 0.5)) * k;
          gx.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`;
          const x = ox + i * tile - tile / 2 + gap / 2;
          const y = oy + j * tile - tile / 2 + gap / 2;
          gx.beginPath();
          gx.roundRect(x, y, tile - gap, tile - gap, r);
          gx.stroke();
        }
      gx.globalCompositeOperation = "lighter";
      for (const p of pos) {
        const twinkle = 0.65 + 0.35 * Math.sin(time * 1.6 + p.d.phase);
        const a = k * twinkle;
        const rad = (1.4 + 1.2 * p.t) * dpr;
        const g = gx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad * 7);
        g.addColorStop(0, p.d.hue);
        g.addColorStop(1, "transparent");
        gx.globalAlpha = a * 0.35;
        gx.fillStyle = g;
        gx.fillRect(p.x - rad * 7, p.y - rad * 7, rad * 14, rad * 14);
        gx.globalAlpha = a;
        gx.fillStyle = "#fff";
        gx.beginPath();
        gx.arc(p.x, p.y, rad * 0.55, 0, Math.PI * 2);
        gx.fill();
      }
      gx.globalAlpha = 1;
      gx.globalCompositeOperation = "source-over";
    };

    let at = progress();
    let last = performance.now();
    let raf = 0;
    let lastText = -1;
    let lastVideo = -1;

    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - last) / 1000, 0.001), 0.1);
      last = now;
      const goal = progress();
      at += (goal - at) * (1 - Math.exp(-dt * 9));
      if (Math.abs(goal - at) < 0.0002) at = goal;

      const v = Math.min(1, at / VIDEO_END);
      const img = nearest(Math.round(v * (COUNT - 1)));
      if (img && (img !== shown || dirty)) {
        draw(img);
        shown = img;
        dirty = false;
        cv.dataset.ready = "";
      }

      // O texto sai em foco assim que a árvore começa a virar.
      const o = 1 - ramp(v, 0.012, 0.06);
      if (Math.abs(o - lastText) > 0.002 || (o === 0) !== (lastText === 0)) {
        lastText = o;
        text.style.opacity = o.toFixed(3);
        text.style.filter = o > 0.001 && o < 0.999 ? `blur(${((1 - o) * 10).toFixed(1)}px)` : "";
        text.style.visibility = o === 0 ? "hidden" : "";
      }

      // A rede de agentes se apaga e os pontos assentam na grade.
      const fade = 1 - ramp(at, 0.8, 0.9);
      if (shown && (Math.abs(fade - lastVideo) > 0.002 || (fade === 0) !== (lastVideo === 0))) {
        lastVideo = fade;
        cv.style.opacity = fade.toFixed(3);
      }
      paintGrid(ramp(at, 0.78, 0.94), now / 1000);
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(box);
    const ro = new ResizeObserver(size);
    ro.observe(stage);
    size();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <section id="inicio" ref={section} className="opening" tabIndex={-1}>
      <div ref={view} className="opening-view">
        <picture aria-hidden="true">
          <source media="(max-aspect-ratio: 1/1)" srcSet={src("m", 0)} />
          <img src={src("d", 0)} alt="" fetchPriority="high" />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
        <canvas ref={gridRef} className="grid" aria-hidden="true" />
        <div ref={copy} className="opening-copy">{children}</div>
      </div>
      <svg className="tab" viewBox="0 0 1000 32" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H110C140 0 150 32 185 32H815C850 32 860 0 890 0H1000V0H0Z" />
      </svg>
    </section>
  );
}
