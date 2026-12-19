"use client";

import { useEffect, useState } from "react";

/** Duração de cada cena no vídeo da abertura e quanto antes do fim da troca a palavra muda (meio da fusão). */
const SCENE = 3.3;
const LEAD = 0.35;

/**
 * O final do título que troca sozinho, entrando em foco, como no "Applied AI for…" da Wonderful.
 * A palavra acompanha a cena do vídeo da abertura: uma palavra por cena, trocando no meio da fusão.
 * Sem o vídeo, troca no mesmo ritmo por relógio.
 */
export function Rotator({ words }: { words: string[] }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const video = document.querySelector<HTMLVideoElement>(".opening-video");
    if (!video) {
      const id = window.setInterval(() => setI((n) => (n + 1) % words.length), SCENE * 1000);
      return () => window.clearInterval(id);
    }
    let frame = 0;
    const tick = () => {
      setI(Math.floor((video.currentTime + LEAD) / SCENE) % words.length);
      frame = video.paused ? 0 : requestAnimationFrame(tick);
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    video.addEventListener("play", start);
    video.addEventListener("seeked", tick);
    if (!video.paused) start();
    return () => {
      cancelAnimationFrame(frame);
      video.removeEventListener("play", start);
      video.removeEventListener("seeked", tick);
    };
  }, [words.length]);

  return (
    <span className="rotator" aria-hidden="true">
      <span key={i}>{words[i]}</span>
    </span>
  );
}
