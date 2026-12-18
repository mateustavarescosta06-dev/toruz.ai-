"use client";

import { useRef, type ReactNode } from "react";

/** Carrossel de cards com as setas à direita do título, como na Wonderful. */
export function Carousel({ title, children }: { title: ReactNode; children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const move = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 10 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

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
    </>
  );
}
