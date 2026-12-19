"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** O vídeo da abertura, em /public/abertura/loop: 1920×1080 no desktop e um recorte vertical de 608×1080 no celular. */
const SRC = { wide: "/abertura/loop/abertura-v2-1920.mp4", tall: "/abertura/loop/abertura-v2-608.mp4" };
const POSTER = { wide: "/abertura/loop/poster-v2-1920.webp", tall: "/abertura/loop/poster-v2-608.webp" };

/**
 * A abertura, como a da Wonderful: um vídeo em loop, tocando sozinho, com a operação real de cada
 * perfil de cliente (aviação, combustível, distribuição, indústria, logística, escritório).
 * O texto fica por cima. O vídeo acompanha de leve o cursor e, ao rolar, desce mais devagar que a página.
 */
export function Opening({ children }: { children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const box = section.current;
    const v = video.current;
    if (!box || !v) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tall = window.matchMedia("(max-aspect-ratio: 1/1)").matches;
    v.poster = tall ? POSTER.tall : POSTER.wide;
    v.src = tall ? SRC.tall : SRC.wide;
    if (calm) return;
    v.play().catch(() => {});

    // Só toca enquanto está na tela.
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(box);

    const copy = box.querySelector<HTMLElement>(".opening-copy");
    // Profundidade: o vídeo desliza de leve contra o cursor. A abertura fica presa e a parte branca sobe por
    // cima como uma folha; enquanto isso o vídeo recua (encolhe e escurece) e o título sai subindo.
    let aimX = 0;
    let aimY = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    let last = performance.now();
    let prev = "";
    let hidden = false;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      aimX = (e.clientX / window.innerWidth) * 2 - 1;
      aimY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      x += (aimX - x) * (1 - Math.exp(-dt * 2.5));
      y += (aimY - y) * (1 - Math.exp(-dt * 2.5));
      const h = box.offsetHeight;
      const p = Math.min(1, Math.max(0, window.scrollY / h));
      const ease = p * p * (3 - 2 * p);
      const t = `translate3d(${(-x * 14).toFixed(1)}px, ${(-y * 9).toFixed(1)}px, 0) scale(${(1.06 - ease * 0.1).toFixed(4)})`;
      if (t !== prev) {
        prev = t;
        v.style.transform = t;
        v.style.filter = ease > 0.001 ? `brightness(${(1 - ease * 0.55).toFixed(3)})` : "";
        if (copy) {
          copy.style.opacity = Math.max(0, 1 - ease * 1.6).toFixed(3);
          copy.style.transform = ease > 0.001 ? `translate3d(0, ${(-ease * 70).toFixed(1)}px, 0)` : "";
        }
      }
      // Coberta pela folha branca, a abertura some e o vídeo pausa.
      const covered = window.scrollY > h + 40;
      if (covered !== hidden) {
        hidden = covered;
        box.style.visibility = covered ? "hidden" : "";
        if (covered) v.pause();
        else v.play().catch(() => {});
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return (
    <section id="inicio" ref={section} className="opening" tabIndex={-1} data-dark>
      <video ref={video} className="opening-video" muted loop playsInline preload="auto" poster={POSTER.wide} aria-hidden="true" />
      <div className="opening-shade" aria-hidden="true" />
      <div className="opening-copy">{children}</div>
    </section>
  );
}
