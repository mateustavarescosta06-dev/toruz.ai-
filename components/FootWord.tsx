"use client";

import { useEffect, useRef } from "react";
import { bigWord, capHeight } from "@/lib/wordmark";

const { width, letters, o } = bigWord;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** O "o": o contorno de fora e o furo, uma elipse que pode girar. */
const ring = (tilt: number) => {
  const [a, b] = o.hole;
  const t = (tilt * Math.PI) / 180;
  const dx = a * Math.cos(t);
  const dy = a * Math.sin(t);
  const p = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  return (
    `M${p(o.cx - o.rx, o.cy)}A${o.rx} ${o.ry} 0 1 0 ${p(o.cx + o.rx, o.cy)}A${o.rx} ${o.ry} 0 1 0 ${p(o.cx - o.rx, o.cy)}Z` +
    `M${p(o.cx - dx, o.cy - dy)}A${a} ${b} ${tilt.toFixed(2)} 1 0 ${p(o.cx + dx, o.cy + dy)}A${a} ${b} ${tilt.toFixed(2)} 1 0 ${p(o.cx - dx, o.cy - dy)}Z`
  );
};

/**
 * O nome gigante no fim da página:
 * - as letras sobem uma depois da outra, junto com a rolagem;
 * - o furo do "o" dá meia volta e para na inclinação do logo;
 * - uma luz fraca passa por dentro das letras e, com mouse, vai atrás dele.
 * Sem JavaScript ou com movimento reduzido, fica parado na posição final.
 */
export function FootWord() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const paths = [...svg.querySelectorAll<SVGPathElement>("#foot-letters path")];
    const light = svg.querySelector("#foot-light");
    const foot = svg.closest("footer") ?? svg;
    let raf = 0;
    let last = 0;
    let shown = -1;
    let mouse: { x: number; y: number } | null = null;
    let lx = width / 2;
    let ly = capHeight / 2;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const box = svg.getBoundingClientRect();
      // 0 quando o nome começa a aparecer, 1 perto do fim da página.
      const goal = clamp((window.innerHeight - box.top) / (box.height * 0.88));
      const next = shown < 0 ? goal : shown + (goal - shown) * Math.min(1, dt * 6);
      if (Math.abs(next - shown) > 0.0004) {
        shown = next;
        paths.forEach((path, k) => {
          const q = clamp((shown - k * 0.09) / 0.6);
          path.setAttribute("transform", `translate(0 ${((1 - q) ** 3 * capHeight * 0.9).toFixed(1)})`);
        });
        paths[1].setAttribute("d", ring(o.tilt - 180 * (1 - shown) ** 2));
      }
      // Sem mouse por perto, a luz atravessa o nome devagar.
      const tx = mouse ? ((mouse.x - box.left) / box.width) * width : width * (0.5 + 0.42 * Math.sin(now / 3800));
      const ty = mouse ? ((mouse.y - box.top) / box.height) * capHeight : capHeight * 0.45;
      const k = Math.min(1, dt * (mouse ? 3 : 1.2));
      lx += (tx - lx) * k;
      ly += (ty - ly) * k;
      light?.setAttribute("gradientTransform", `translate(${lx.toFixed(1)} ${ly.toFixed(1)}) scale(900 620)`);
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(svg);
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") mouse = { x: e.clientX, y: e.clientY };
    };
    const leave = () => {
      mouse = null;
    };
    foot.addEventListener("pointermove", move as EventListener, { passive: true });
    foot.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      foot.removeEventListener("pointermove", move as EventListener);
      foot.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <svg ref={ref} className="foot-word" viewBox={`0 0 ${width} ${capHeight}`} aria-hidden="true">
      <defs>
        <linearGradient id="foot-fade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={capHeight}>
          <stop stopColor="#fff" stopOpacity=".2" />
          <stop offset=".95" stopColor="#fff" stopOpacity=".02" />
        </linearGradient>
        <radialGradient id="foot-light" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform={`translate(${width / 2} ${capHeight / 2}) scale(900 620)`}>
          <stop stopColor="#ffe3d6" stopOpacity=".34" />
          <stop offset=".45" stopColor="#c3cdf7" stopOpacity=".16" />
          <stop offset="1" stopColor="#c9b8f2" stopOpacity="0" />
        </radialGradient>
        <g id="foot-letters">
          {letters.map((d, k) => <path key={k} d={k === 1 ? ring(o.tilt) : d} fillRule="evenodd" />)}
        </g>
      </defs>
      <use href="#foot-letters" fill="url(#foot-fade)" />
      <use href="#foot-letters" fill="url(#foot-light)" />
    </svg>
  );
}
