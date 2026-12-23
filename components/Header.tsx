"use client";

import { useEffect, useRef, useState } from "react";
import { nav, whatsapp } from "@/lib/content";
import { pageFor } from "@/lib/routes";
import { Wordmark } from "@/components/Wordmark";

const links = [{ href: "#inicio", label: "Toruz AI" }, ...nav];

/**
 * A barra, como a da Mont-Fort (lida no código deles):
 * - no topo da página fica solta e transparente;
 * - ao descer some, ao subir volta sobre um painel branco e, sem o mouse em cima, some de novo depois de 1,5 s;
 * - um traço só desliza até o link sob o mouse e volta ao da seção atual;
 * - "Menu" rola o texto no hover, e os dois pontos viram quatro, em losango, com o menu aberto.
 */
export function Header({ current, contact = "#diagnostico" }: { current?: string; contact?: string }) {
  // Fora da página inicial (current vem preenchido), os links levam às páginas ou às seções dela e o item marcado é fixo.
  const to = (hash: string) => (current ? pageFor(hash) : hash);
  const ref = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(current ?? "#inicio");
  const openRef = useRef(false);
  openRef.current = open;

  // Traço: vai até o elemento dado, com a curva power2.out de 0,6 s da Mont-Fort.
  const slide = (el: Element | null) => {
    const bar = line.current;
    const box = list.current;
    const span = el?.querySelector("span");
    if (!bar || !box || !span) return;
    const a = span.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    bar.style.transform = `translateX(${(a.left - b.left).toFixed(1)}px) scaleX(${a.width.toFixed(1)})`;
  };

  // Rolagem: no topo, transparente; descendo, some; subindo, volta e some sozinha depois de 1,5 s.
  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    let last = window.scrollY;
    let timer = 0;
    let hover = false;
    const set = (state: string) => {
      if (bar.dataset.state !== state) bar.dataset.state = state;
    };
    const later = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!hover && !openRef.current && window.scrollY >= 20) set("down");
      }, 1500);
    };
    const onScroll = () => {
      const y = window.scrollY;
      if (openRef.current) return;
      if (y < 20) {
        window.clearTimeout(timer);
        set("top");
      } else if (Math.abs(y - last) > 1) {
        if (y > last) set("down");
        else {
          set("up");
          later();
        }
      }
      last = y;
    };
    const enter = () => {
      hover = true;
      window.clearTimeout(timer);
    };
    const leave = () => {
      hover = false;
      if (bar.dataset.state === "up") later();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    bar.addEventListener("mouseenter", enter);
    bar.addEventListener("mouseleave", leave);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      bar.removeEventListener("mouseenter", enter);
      bar.removeEventListener("mouseleave", leave);
    };
  }, []);

  // Seção atual: o traço fica no link dela.
  useEffect(() => {
    if (current) return;
    const targets = links.map((l) => document.querySelector(l.href)).filter((el): el is Element => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(`#${e.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [current]);

  useEffect(() => {
    const el = list.current?.querySelector(`a[data-to="${active}"]`) ?? null;
    slide(el);
    const onResize = () => slide(list.current?.querySelector(`a[data-to="${active}"]`) ?? null);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [active]);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const word = open ? "Fechar" : "Menu";

  return (
    <header ref={ref} className="bar" data-state="top" data-open={open || undefined}>
      <nav aria-label="Principal">
        <div ref={list} className="bar-list" onMouseLeave={() => slide(list.current?.querySelector(`a[data-to="${active}"]`) ?? null)}>
          {links.map((l, k) => (
            <a key={l.href} href={to(l.href)} data-to={l.href} className={`bar-item${k ? " side" : ""}${active === l.href ? " now" : ""}`} onMouseEnter={(e) => slide(e.currentTarget)}>
              <span>{k ? l.label : <Wordmark small />}</span>
            </a>
          ))}
          <span ref={line} className="bar-line" aria-hidden="true" />
        </div>
        <a href={contact} className="bar-cta">Agendar diagnóstico</a>
        <button type="button" className={`bar-menu${open ? " close" : ""}`} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          <span className="roll" aria-hidden="true">
            <span>{word}</span>
            <span>{word}</span>
          </span>
          <span className="sr">{word}</span>
          <span aria-hidden="true" className="bar-dots"><i /><i /><i /><i /></span>
        </button>
      </nav>
      <div id="menu" className="menu" data-open={open || undefined} aria-hidden={!open} inert={!open}>
        <span className="menu-glow" aria-hidden="true" />
        <div className="menu-grid">
          <ul>
            {links.map((l, k) => (
              <li key={l.href} style={{ transitionDelay: open ? `${0.12 + k * 0.06}s` : "0s" }}>
                <a href={to(l.href)} className={active === l.href ? "now" : undefined} onClick={() => setOpen(false)}>
                  <small>{String(k + 1).padStart(2, "0")}</small>
                  <span>{l.label}</span>
                  <i aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <div className="menu-side" style={{ transitionDelay: open ? `${0.12 + links.length * 0.06}s` : "0s" }}>
            <p>IA aplicada para operações físicas. Agentes que fazem o trabalho do dia a dia, com a sua equipe no controle.</p>
            <a className="pill small" href={contact} onClick={() => setOpen(false)}>Agendar diagnóstico</a>
            <a className="menu-wa" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">Falar no WhatsApp <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </div>
    </header>
  );
}
