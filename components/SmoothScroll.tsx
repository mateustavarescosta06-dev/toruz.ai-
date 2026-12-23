"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/**
 * Rolagem suave da página inteira, como no Terminal e na Mont-Fort (Lenis, lerp 0.1).
 * A abertura lê a rolagem já suavizada, então o vídeo, o texto e a página andam juntos.
 * No toque, o celular mantém a rolagem nativa dele.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: true, autoRaf: true });
    // Quem chega de outra página com uma seção no endereço (/#equipe) vai direto para ela.
    const target = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
    // A posição é medida na página, e não pelo Lenis, que acabou de ligar e ainda não sabe onde a rolagem está.
    if (target) lenis.scrollTo(target.getBoundingClientRect().top + window.scrollY, { immediate: true, force: true });
    return () => lenis.destroy();
  }, []);
  return null;
}
