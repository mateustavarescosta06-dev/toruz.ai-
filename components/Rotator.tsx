"use client";

import { useEffect, useState } from "react";

/** O final do título que troca sozinho, entrando em foco, como no "Applied AI for…" da Wonderful. */
export function Rotator({ words }: { words: string[] }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % words.length), 2600);
    return () => window.clearInterval(id);
  }, [words.length]);

  return (
    <span className="rotator" aria-hidden="true">
      <span key={i}>{words[i]}</span>
    </span>
  );
}
