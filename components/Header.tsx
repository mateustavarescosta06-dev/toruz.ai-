"use client";

import { useEffect, useRef, useState } from "react";
import { nav } from "@/lib/content";

/**
 * A barra, como na Mont-Fort: solta e transparente no topo da página.
 * Some quando a pessoa desce e volta quando ela sobe, agora sobre um painel branco.
 */
export function Header() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const top = y < 24;
      bar.dataset.state = top ? "top" : y < last - 2 ? "up" : y > last + 2 ? "down" : bar.dataset.state || "down";
      last = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header ref={ref} className="bar" data-state="top" data-open={open || undefined}>
      <nav aria-label="Principal">
        <a href="#inicio" className="bar-item now">Toruz AI</a>
        {nav.map((item) => (
          <a key={item.href} href={item.href} className="bar-item side">{item.label}</a>
        ))}
        <a href="#diagnostico" className="bar-cta">Agendar diagnóstico</a>
        <button type="button" className="bar-menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          Menu <span aria-hidden="true" className="bar-dots"><i /><i /></span>
        </button>
      </nav>
      <div id="menu" className="menu" hidden={!open}>
        {[...nav, { href: "#diagnostico", label: "Agendar diagnóstico" }].map((item) => (
          <a key={item.href} href={item.href} onClick={() => setOpen(false)}>{item.label}</a>
        ))}
      </div>
    </header>
  );
}
