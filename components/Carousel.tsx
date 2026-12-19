"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Carrossel de cards, como o da Wonderful: setas à direita do título, arrastar com o mouse (com inércia)
 * e uma barra fina que mostra quanto do carrossel já passou.
 */
export function Carousel({ title, children }: { title: ReactNode; children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  const move = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 10 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  useEffect(() => {
    const el = track.current;
    const fill = bar.current;
    if (!el || !fill) return;

    const progress = () => {
      const max = el.scrollWidth - el.clientWidth;
      const p = max > 0 ? el.scrollLeft / max : 1;
      const view = el.clientWidth / el.scrollWidth;
      fill.style.width = `${(view * 100).toFixed(2)}%`;
      fill.style.transform = `translateX(${((p * (1 - view)) / view * 100).toFixed(2)}%)`;
    };
    progress();
    el.addEventListener("scroll", progress, { passive: true });
    window.addEventListener("resize", progress);

    // Arrastar com o mouse, soltando com inércia. No toque, o navegador já faz isso sozinho.
    let down = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;
    let lastX = 0;
    let lastT = 0;
    let vel = 0;
    let raf = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      cancelAnimationFrame(raf);
      down = true;
      moved = false;
      startX = lastX = e.clientX;
      startLeft = el.scrollLeft;
      lastT = performance.now();
      vel = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 4) {
        moved = true;
        el.classList.add("dragging");
      }
      if (!moved) return;
      el.scrollLeft = startLeft - dx;
      const now = performance.now();
      vel = (lastX - e.clientX) / Math.max(1, now - lastT);
      lastX = e.clientX;
      lastT = now;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      if (!moved) return;
      let v = vel * 16;
      const glide = () => {
        v *= 0.92;
        el.scrollLeft += v;
        if (Math.abs(v) > 0.4) raf = requestAnimationFrame(glide);
        else el.classList.remove("dragging");
      };
      raf = requestAnimationFrame(glide);
    };
    // Um arraste não vira clique no card.
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", progress);
      window.removeEventListener("resize", progress);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("click", onClick, true);
    };
  }, []);

  return (
    <>
      <div className="w-wrap head-row">
        {title}
        <div className="arrows">
          <button type="button" aria-label="Anterior" onClick={() => move(-1)}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
          </button>
          <button type="button" aria-label="Próximo" onClick={() => move(1)}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
          </button>
        </div>
      </div>
      <ul ref={track} className="cards">{children}</ul>
      <div className="w-wrap">
        <div className="cards-progress" aria-hidden="true"><span ref={bar} /></div>
      </div>
    </>
  );
}
