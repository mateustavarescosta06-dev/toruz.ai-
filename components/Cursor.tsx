"use client";

import { useEffect, useRef } from "react";

/**
 * Cursor, como o da Mont-Fort (lido no código deles): um círculo de 52 px que segue o mouse com atraso
 * (lerp de dt × 5), gira com a velocidade horizontal e cresce até 30% com a rapidez.
 * Em links e botões o círculo some quase todo e dois pontos entram; ao clicar, encolhe.
 * A cor troca pelo fundo: branco sobre as partes escuras ([data-dark]), grafite sobre o branco.
 * Só aparece com mouse; no toque, nada.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let mx = 0;
    let my = 0;
    let lx = 0;
    let ly = 0;
    let px = 0;
    let py = 0;
    let first = true;
    let raf = 0;
    let last = performance.now();
    let magnet: HTMLElement | null = null;

    /** Botões magnéticos: o botão sob o mouse é puxado na direção dele, até uns 8 px, e volta com mola ao sair. */
    const pull = (t: Element | null, x: number, y: number) => {
      const b = (t?.closest(".pill, .chip-btn, .arrow") as HTMLElement | null) ?? null;
      if (magnet && magnet !== b) {
        magnet.style.removeProperty("--mx");
        magnet.style.removeProperty("--my");
        magnet.style.removeProperty("--px");
        magnet.style.removeProperty("--py");
      }
      magnet = b;
      if (!b || calm) return;
      const r = b.getBoundingClientRect();
      const dx = (x - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (y - (r.top + r.height / 2)) / (r.height / 2);
      b.style.setProperty("--mx", `${(Math.max(-1, Math.min(1, dx)) * 8).toFixed(1)}px`);
      b.style.setProperty("--my", `${(Math.max(-1, Math.min(1, dy)) * 5).toFixed(1)}px`);
      // Onde o cursor está dentro do botão: o brilho iridescente segue esse ponto.
      b.style.setProperty("--px", `${(((x - r.left) / r.width) * 100).toFixed(1)}%`);
      b.style.setProperty("--py", `${(((y - r.top) / r.height) * 100).toFixed(1)}%`);
    };

    const move = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (first) {
        lx = px = mx;
        ly = py = my;
        first = false;
      }
      el.classList.add("visible");
      const t = e.target instanceof Element ? e.target : null;
      const clickable = !!t?.closest("a, button, summary, [role=tab], input, textarea, label");
      const dark = !!t?.closest("[data-dark]");
      const config = clickable ? "clickable" : "default";
      const theme = dark ? "dark" : "light";
      if (el.dataset.config !== config) el.dataset.config = config;
      if (el.dataset.theme !== theme) el.dataset.theme = theme;
      pull(t, mx, my);
    };
    const down = () => el.classList.add("down");
    const up = () => el.classList.remove("down");
    const leave = () => el.classList.remove("visible");
    const enter = () => !first && el.classList.add("visible");

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const k = calm ? 1 : Math.min(1, dt * 5);
      lx += (mx - lx) * k;
      ly += (my - ly) * k;
      const dx = lx - px;
      const speed = Math.hypot(lx - px, ly - py);
      const scale = 1 + Math.min(0.3, speed * 0.007);
      el.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0) rotate(${dx.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      px = lx;
      py = ly;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mousedown", down);
    window.addEventListener("mouseup", up);
    document.addEventListener("mouseleave", leave);
    document.addEventListener("mouseenter", enter);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mousedown", down);
      window.removeEventListener("mouseup", up);
      document.removeEventListener("mouseleave", leave);
      document.removeEventListener("mouseenter", enter);
    };
  }, []);

  return (
    <div ref={ref} className="cursor" data-config="default" data-theme="dark" aria-hidden="true">
      <div className="inner">
        <div className="circle" />
        <div className="dot dot-left" />
        <div className="dot dot-right" />
      </div>
    </div>
  );
}
