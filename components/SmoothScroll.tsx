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
    return () => lenis.destroy();
  }, []);
  return null;
}
