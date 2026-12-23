"use client";

import { useEffect, useRef, useState } from "react";
import { drawRing, fitCanvas } from "@/lib/ring";

const stages: [string, string][] = [
  ["O trabalho entra", "Um pedido, um relatório ou um documento chega pelo canal de sempre."],
  ["O agente prepara", "Ele lê, confere com os sistemas e deixa a próxima ação pronta."],
  ["A pessoa decide", "Quem responde pela área aprova, corrige ou recusa."],
  ["O resultado volta", "O que aconteceu fica registrado e orienta a próxima decisão."],
];

const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** A cena do slogan: a rolagem junta os pedaços do anel, etapa por etapa, até o círculo fechar. */
export function FullCircle() {
  const section = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const root = section.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let shown = -1;
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const box = root.getBoundingClientRect();
      const goal = calm ? 1 : clamp(-box.top / Math.max(1, box.height - window.innerHeight));
      shown = shown < 0 ? goal : shown + (goal - shown) * Math.min(1, dt * 7);
      setStep(calm ? 4 : shown > 0.8 ? 4 : Math.min(3, Math.floor(shown / 0.2)));
      const { ctx, w, h } = fitCanvas(canvas);
      if (!ctx) return;
      const wide = w > 860;
      const q = clamp(shown / 0.8);
      const closed = q * q * (3 - 2 * q);
      const end = clamp((shown - 0.78) / 0.16);
      // No fim o anel vai para o centro, cresce e recua, para o slogan ficar na frente.
      const cx = wide ? 0.68 - 0.18 * end : 0.5;
      const cy = wide ? 0.55 - 0.05 * end : 0.4 + 0.08 * end;
      drawRing(ctx, { x: w * cx, y: h * cy, size: Math.min(w * (wide ? 0.18 : 0.26), h * 0.27) * (1 + (wide ? 0.42 : 0.3) * end), closed, spin: 0.4 + shown * 1.4 + (calm ? 0 : now / 30000), alpha: 0.95 - 0.62 * end, line: wide ? 1 : 0.8 });
      if (!calm) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    });
    io.observe(root);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={section} className="fc" data-dark data-step={step} aria-labelledby="circulo-titulo">
      <div className="fc-stage">
        <canvas ref={canvasRef} aria-hidden="true" />
        <ol className="w-wrap fc-steps">
          {stages.map(([t, d], k) => (
            <li key={t} data-on={k === step || undefined} data-past={k < step || undefined}>
              <small aria-hidden="true">{String(k + 1).padStart(2, "0")}</small>
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ol>
        <div className="fc-end">
          <h2 id="circulo-titulo" lang="en">Intelligence comes full circle.</h2>
          <p>A inteligência fecha o ciclo: o que a operação faz hoje melhora o que ela decide amanhã.</p>
        </div>
      </div>
    </section>
  );
}
