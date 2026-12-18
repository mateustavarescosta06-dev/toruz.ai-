"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Motes } from "@/lib/abertura/particulas";
import { RITMO } from "@/lib/abertura/ritmo";

/** Quadros pré-renderizados da abertura, em /public/abertura/v3: "d" em 1920×1080, "m" recortado ao centro em 810×1440 (as medidas do Terminal). */
const COUNT = 484;
const BASE = "/abertura/v3";
const src = (set: string, i: number) => `${BASE}/${set}/${String(i).padStart(3, "0")}.webp`;

/** Até onde a rolagem é do vídeo; depois dele, os pontos assentam na grade. */
const VIDEO_END = 0.82;

/** Cores da marca, as do arco-íris suave do símbolo. */
const HUES = ["#2789b5", "#3fae8c", "#d8b25a", "#cf6a4c", "#c9ced6", "#6fb7d8"];

const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** Da posição na rolagem (0 a 1) para o quadro, fracionário, pelo ritmo medido do vídeo. */
function frameAt(v: number) {
  let lo = 0;
  let hi = RITMO.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (RITMO[mid] <= v) lo = mid;
    else hi = mid;
  }
  const span = RITMO[hi] - RITMO[lo] || 1;
  return Math.min(COUNT - 1, lo + clamp((v - RITMO[lo]) / span));
}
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
 * No fim, os agentes assentam numa grade de ladrilhos escuros, e a página branca sobe por cima.
 */
export function Opening({ children }: { children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const gridRef = useRef<HTMLCanvasElement>(null);
  const motesRef = useRef<HTMLCanvasElement>(null);
  const copy = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = section.current;
    const stage = view.current;
    const cv = canvas.current;
    const gv = gridRef.current;
    const mv = motesRef.current;
    const text = copy.current;
    if (!box || !stage || !cv || !gv || !mv || !text) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d", { alpha: false });
    const gx = gv.getContext("2d");
    const mx = mv.getContext("2d");
    if (!ctx || !gx || !mx) return;
    const small = window.matchMedia("(max-width: 860px)").matches;
    const motes = new Motes(small);

    const set = window.matchMedia("(max-aspect-ratio: 1/1)").matches ? "m" : "d";
    const frames: (HTMLImageElement | null)[] = new Array(COUNT).fill(null);
    let alive = true;
    let dirty = true;
    let shown: HTMLImageElement | null = null;

    const queue = order();
    const asked = new Set<number>();
    /** Põe na frente da fila os quadros perto de onde a pessoa está. */
    const near = (i: number) => {
      for (const k of [i, i + 1, i - 1, i + 2, i + 4, i - 2, i + 6, i + 8]) {
        if (k >= 0 && k < COUNT && !asked.has(k) && !frames[k]) {
          const at = queue.indexOf(k);
          if (at > 0) queue.splice(at, 1);
          if (at !== 0) queue.unshift(k);
        }
      }
    };
    const pull = () => {
      let i = queue.shift();
      while (i !== undefined && asked.has(i)) i = queue.shift();
      if (i === undefined || !alive) return;
      asked.add(i);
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
    /** A grade do Terminal, desenhada uma vez por tamanho de tela: blocos escuros com a luz pegando de raspão em trechos das bordas. */
    const gridArt = document.createElement("canvas");
    const ga = gridArt.getContext("2d")!;
    /** Reflexos coloridos: a luz dos agentes que fica um instante nas bordas antes de apagar. */
    let glints: { x1: number; y1: number; x2: number; y2: number; hue: string; phase: number }[] = [];

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.round(stage.clientWidth * dpr);
      h = Math.round(stage.clientHeight * dpr);
      cv.width = gv.width = mv.width = gridArt.width = w;
      cv.height = gv.height = mv.height = gridArt.height = h;
      motes.resize(w, h, dpr);
      ctx.imageSmoothingQuality = "high";

      // Blocos de uns 6% da largura, como no Terminal.
      const tile = Math.max(70 * dpr, Math.round(w / 16.5));
      const cols = Math.ceil(w / tile) + 1;
      const rows = Math.ceil(h / tile) + 1;
      const ox = (w - cols * tile) / 2;
      const oy = (h - rows * tile) / 2;
      const inset = tile * 0.16;
      let seed = 7;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      ga.clearRect(0, 0, w, h);
      ga.lineWidth = Math.max(1, dpr);
      ga.lineCap = "round";
      glints = [];
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const x = ox + i * tile;
          const y = oy + j * tile;
          // Luz mais forte no meio e no alto, onde estava a rede de agentes.
          const dx = (x + tile / 2) / w - 0.5;
          const dy = (y + tile / 2) / h - 0.38;
          const light = 0.45 + 0.55 * Math.exp(-(dx * dx * 3.2 + dy * dy * 4));
          // Quatro bordas, cada uma um traço entre os cantos arredondados, com brilho próprio; algumas só pela metade.
          const edges: [number, number, number, number][] = [
            [x + inset, y, x + tile - inset, y],
            [x + tile, y + inset, x + tile, y + tile - inset],
            [x + inset, y + tile, x + tile - inset, y + tile],
            [x, y + inset, x, y + tile - inset],
          ];
          for (const [x1, y1, x2, y2] of edges) {
            const r = rnd();
            if (r < 0.12) continue;
            const part = r < 0.35 ? 0.35 + rnd() * 0.4 : 1;
            const from = part < 1 ? rnd() * (1 - part) : 0;
            const ax = x1 + (x2 - x1) * from;
            const ay = y1 + (y2 - y1) * from;
            const bx = x1 + (x2 - x1) * (from + part);
            const by = y1 + (y2 - y1) * (from + part);
            const alpha = (0.05 + Math.pow(rnd(), 2.2) * 0.2) * light;
            ga.strokeStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
            ga.beginPath();
            ga.moveTo(ax, ay);
            ga.lineTo(bx, by);
            ga.stroke();
            if (rnd() < 0.05 * light) glints.push({ x1: ax, y1: ay, x2: bx, y2: by, hue: HUES[Math.floor(rnd() * HUES.length)], phase: rnd() * 6.28 });
          }
        }
      dirty = true;
    };

    const progress = () => {
      const range = box.offsetHeight - window.innerHeight;
      return range > 0 ? clamp((window.scrollY - box.offsetTop) / range) : 0;
    };

    const draw = (img: HTMLImageElement, alpha = 1) => {
      ctx.globalAlpha = alpha;
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.globalAlpha = 1;
    };

    /** Mostra a grade (k) e os reflexos coloridos que vão apagando (glow). */
    const paintGrid = (k: number, glow: number, time: number) => {
      gx.clearRect(0, 0, w, h);
      if (k <= 0.001) return;
      gx.globalAlpha = k;
      gx.drawImage(gridArt, 0, 0);
      if (glow > 0.01) {
        gx.globalCompositeOperation = "lighter";
        gx.lineCap = "round";
        gx.lineWidth = 1.6 * dpr;
        gx.shadowBlur = 10 * dpr;
        for (const g of glints) {
          gx.globalAlpha = k * glow * (0.45 + 0.55 * Math.sin(time * 1.1 + g.phase) ** 2);
          gx.strokeStyle = g.hue;
          gx.shadowColor = g.hue;
          gx.beginPath();
          gx.moveTo(g.x1, g.y1);
          gx.lineTo(g.x2, g.y2);
          gx.stroke();
        }
        gx.shadowBlur = 0;
        gx.globalCompositeOperation = "source-over";
      }
      gx.globalAlpha = 1;
    };

    let at = progress();
    let vel = 0;
    let last = performance.now();
    let raf = 0;
    let lastText = -1;
    let lastVideo = -1;
    let lastFrame = -1;
    let lastShift = 0;
    let lastCamera = "";
    let flow = at * Math.max(1, (box.offsetHeight - window.innerHeight) / window.innerHeight);
    let spin = 0;
    let spinVel = 0;

    // Mouse (ou inclinação do celular) e cursor, para a profundidade e as partículas.
    let aimX = 0;
    let aimY = 0;
    let lookX = 0;
    let lookY = 0;
    let cursor: [number, number] | null = null;
    const onPointer = (e: PointerEvent) => {
      // Só o mouse inclina a cena; o dedo rolando a página não deve mexer nela.
      if (e.pointerType !== "mouse") return;
      aimX = (e.clientX / window.innerWidth) * 2 - 1;
      aimY = (e.clientY / window.innerHeight) * 2 - 1;
      cursor = e.pointerType === "mouse" ? [e.clientX / window.innerWidth, e.clientY / window.innerHeight] : null;
    };
    const onLeave = () => (cursor = null);
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      aimX = Math.max(-1, Math.min(1, e.gamma / 25));
      aimY = Math.max(-1, Math.min(1, (e.beta - 45) / 25));
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("deviceorientation", onTilt);

    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - last) / 1000, 0.001), 0.1);
      last = now;
      const goal = progress();
      // A rolagem já chega suave pelo Lenis (ou pela inércia nativa do toque): o vídeo só a lê, como no Terminal.
      const before = at;
      at = goal;
      const range = Math.max(1, (box.offsetHeight - window.innerHeight) / window.innerHeight);
      vel += ((at - before) / dt - vel) * (1 - Math.exp(-dt * 8));
      const speed = vel * range;

      lookX += (aimX - lookX) * (1 - Math.exp(-dt * 3));
      lookY += (aimY - lookY) * (1 - Math.exp(-dt * 3));

      // O fundo acompanha o cursor: o vídeo desliza para o lado oposto e inclina um pouco; a grade, mais perto, desliza menos.
      // Camadas em profundidades diferentes, como uma janela 3D. Só redesenha a transformação quando ela muda.
      // Câmera com atraso, como no Dala: ao rolar o fundo fica um pouco para trás, inclina no sentido da
      // rolagem e alcança depois; ao longo da abertura ele se aproxima devagar. O campo de partículas gira com inércia.
      const scr = at * range;
      flow += (scr - flow) * (1 - Math.exp(-dt * 4.5));
      const lag = Math.max(-0.6, Math.min(0.6, scr - flow));
      spinVel = spinVel * Math.exp(-dt * 1.3) + speed * dt * 0.55;
      spin += spinVel * dt;

      const tx = -lookX * 22;
      const ty = -lookY * 14 + lag * 60;
      const zoom = 1.06 + 0.04 * Math.min(1, at / VIDEO_END) + Math.abs(lag) * 0.03;
      const camera = `perspective(1600px) rotateY(${(lookX * 1.1).toFixed(3)}deg) rotateX(${(-lookY * 0.8 - lag * 3).toFixed(3)}deg) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${zoom.toFixed(4)})`;
      if (camera !== lastCamera) {
        lastCamera = camera;
        cv.style.transform = camera;
        gv.style.transform = `translate3d(${(tx * 0.35).toFixed(1)}px, ${(ty * 0.35).toFixed(1)}px, 0) scale(1.02)`;
      }

      // Entre dois quadros, mistura os dois: o vídeo desliza em vez de pular.
      const v = Math.min(1, at / VIDEO_END);
      const fr = frameAt(v);
      const i0 = Math.floor(fr);
      const t = fr - i0;
      const a0 = frames[i0];
      const a1 = frames[Math.min(COUNT - 1, i0 + 1)];
      if (!a0 || !a1) near(i0);
      if (Math.abs(fr - lastFrame) > 0.004 || dirty) {
        if (a0 && a1) {
          draw(a0);
          if (t > 0.02) draw(a1, t);
          shown = a0;
        } else {
          const img = nearest(Math.round(fr));
          if (img) {
            draw(img);
            shown = img;
          }
        }
        if (shown) {
          lastFrame = fr;
          dirty = false;
          cv.dataset.ready = "";
        }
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
      // A grade já está por baixo e a rede de agentes se apaga por cima dela, como os fios de luz do Terminal.
      const fade = 1 - ramp(at, 0.76, 0.88);
      if (shown && (Math.abs(fade - lastVideo) > 0.002 || (fade === 0) !== (lastVideo === 0))) {
        lastVideo = fade;
        cv.style.opacity = fade.toFixed(3);
      }
      paintGrid(ramp(at, 0.7, 0.86), 1 - ramp(at, 0.86, 0.99), now / 1000);
      motes.frame(mx, dt, now / 1000, fr / (COUNT - 1), [lookX, lookY], cursor, speed, 1 - ramp(at, 0.74, 0.86), flow, spin);

      // Quando a página branca sobe, a cena desce na metade da velocidade (o parallax do Terminal).
      const over = window.scrollY - (box.offsetTop + box.offsetHeight - window.innerHeight);
      const shift = over > 0 ? Math.round(over * 0.5) : 0;
      if (shift !== lastShift) {
        lastShift = shift;
        stage.style.transform = shift ? `translate3d(0, ${shift}px, 0)` : "";
      }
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
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("deviceorientation", onTilt);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <section id="inicio" ref={section} className="opening" tabIndex={-1} data-dark>
      <div ref={view} className="opening-view">
        <picture aria-hidden="true">
          <source media="(max-aspect-ratio: 1/1)" srcSet={src("m", 0)} />
          <img src={src("d", 0)} alt="" fetchPriority="high" />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
        <canvas ref={motesRef} className="motes" aria-hidden="true" />
        <canvas ref={gridRef} className="grid" aria-hidden="true" />
        <div ref={copy} className="opening-copy">{children}</div>
      </div>
    </section>
  );
}
