"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Quadros pré-renderizados da abertura, em /public/abertura/v2: "d" em 16:9, "m" recortado ao centro para telas em pé. */
const COUNT = 242;
const BASE = "/abertura/v2";
const src = (set: string, i: number) => `${BASE}/${set}/${String(i).padStart(3, "0")}.webp`;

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

/**
 * A abertura: a árvore sobre o torus vira para baixo, se desfaz em pontos e os pontos viram agentes.
 * Um vídeo pré-renderizado, quadro a quadro, que a rolagem avança e volta (a técnica do Terminal).
 */
export function Opening({ children }: { children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const copy = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = section.current;
    const stage = view.current;
    const cv = canvas.current;
    const text = copy.current;
    if (!box || !stage || !cv || !text) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d", { alpha: false });
    if (!ctx) return;
    ctx.imageSmoothingQuality = "high";

    const set = window.matchMedia("(max-aspect-ratio: 1/1)").matches ? "m" : "d";
    const frames: (HTMLImageElement | null)[] = new Array(COUNT).fill(null);
    let alive = true;
    let dirty = true;
    let shown: HTMLImageElement | null = null;

    // Carga em fila, poucas de cada vez, para não disputar a rede com o resto da página.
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

    /** Quadro carregado mais próximo do pedido. */
    const nearest = (i: number) => {
      for (let d = 0; d < COUNT; d++) {
        if (frames[i - d]) return frames[i - d];
        if (frames[i + d]) return frames[i + d];
      }
      return null;
    };

    let w = 0;
    let h = 0;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.round(stage.clientWidth * dpr);
      h = Math.round(stage.clientHeight * dpr);
      cv.width = w;
      cv.height = h;
      ctx.imageSmoothingQuality = "high";
      dirty = true;
    };

    const progress = () => {
      const range = box.offsetHeight - window.innerHeight;
      return range > 0 ? clamp((window.scrollY - box.offsetTop) / range) : 0;
    };

    let at = progress();
    let last = performance.now();
    let raf = 0;
    let lastText = -1;
    let lastView = -1;

    const draw = (img: HTMLImageElement) => {
      // Preenche a tela inteira, como object-fit: cover.
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    };

    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - last) / 1000, 0.001), 0.1);
      last = now;
      const goal = progress();
      at += (goal - at) * (1 - Math.exp(-dt * 9));
      if (Math.abs(goal - at) < 0.0002) at = goal;

      const img = nearest(Math.round(at * (COUNT - 1)));
      if (img && (img !== shown || dirty)) {
        draw(img);
        shown = img;
        dirty = false;
        cv.dataset.ready = "";
      }

      // O texto da abertura sai em foco, assim que a árvore começa a virar.
      const o = 1 - ramp(at, 0.012, 0.06);
      if (Math.abs(o - lastText) > 0.002 || (o === 0) !== (lastText === 0)) {
        lastText = o;
        text.style.opacity = o.toFixed(3);
        text.style.filter = o > 0.001 && o < 0.999 ? `blur(${((1 - o) * 10).toFixed(1)}px)` : "";
        text.style.visibility = o === 0 ? "hidden" : "";
      }
      // No fim, a rede de agentes se apaga e deixa a cena seguinte aparecer por trás.
      const v = 1 - ramp(at, 0.93, 1);
      if (Math.abs(v - lastView) > 0.002 || (v === 0) !== (lastView === 0)) {
        lastView = v;
        stage.style.opacity = v.toFixed(3);
      }
      raf = requestAnimationFrame(tick);
    };

    // Só anima enquanto a abertura está na tela.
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
        <div ref={copy} className="opening-copy">{children}</div>
      </div>
    </section>
  );
}
