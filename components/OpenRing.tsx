"use client";

import { useEffect, useRef } from "react";
import { drawRing, fitCanvas } from "@/lib/ring";

/** O círculo ainda aberto, no topo da página: pedaços soltos que giram devagar e se afastam com a rolagem. */
export function OpenRing() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const draw = (now: number) => {
      const { ctx, w, h } = fitCanvas(canvas);
      if (!ctx) return;
      const wide = w > 860;
      const gone = Math.min(1, window.scrollY / Math.max(1, h));
      drawRing(ctx, { x: w * (wide ? 0.745 : 0.56), y: h * (wide ? 0.55 : 0.32), size: Math.min(w * (wide ? 0.165 : 0.27), h * 0.27), closed: 0.32 - gone * 0.32, spin: calm ? 0.4 : 0.4 + now / 26000, alpha: 0.78 - gone * 0.4, line: wide ? 1 : 0.8 });
      if (!calm) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} className="op-ring" aria-hidden="true" />;
}
