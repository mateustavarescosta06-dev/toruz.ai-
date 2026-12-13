"use client";

import { useState } from "react";
import { cycles } from "@/lib/content";
import { stepAngle, STEPS, torusState } from "@/lib/torus";

export function Cycle() {
  const [cycleIndex, setCycleIndex] = useState(0);
  const [step, setStep] = useState(0);
  const cycle = cycles[cycleIndex];
  const current = cycle.steps[step];
  const next = (step + 1) % STEPS;

  const go = (i: number) => {
    torusState.step = i;
    setStep(i);
  };

  return (
    <section id="ciclo" className="cycle" aria-labelledby="ciclo-titulo">
      <div className="wrap cycle-grid">
        <div className="cycle-head">
          <h2 id="ciclo-titulo">O trabalho passa por todas as áreas e volta como dado.</h2>
          <div className="switch" role="group" aria-label="Escolha o exemplo">
            {cycles.map((c, i) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={i === cycleIndex}
                onClick={() => {
                  setCycleIndex(i);
                  go(0);
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ring" data-torus="cycle">
          <img className="torus-static" src="/brand/simbolo-luminoso.webp" alt="" loading="lazy" />
          <ol>
            {cycle.steps.map((s, i) => {
              const angle = stepAngle(i);
              const x = Math.cos(angle);
              const style = { "--x": x.toFixed(4), "--y": (-Math.sin(angle)).toFixed(4) } as React.CSSProperties;
              return (
                <li key={s.name} style={style} data-side={x > 0.1 ? "right" : x < -0.1 ? "left" : "top"}>
                  <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => go(i)}>
                    <span className="num">{i + 1}</span>
                    <span className="name">{s.name}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="cycle-detail">
          <div aria-live="polite">
            <h3>
              <span className="num">{step + 1}</span> {current.name}
            </h3>
            <dl>
              <dt>O agente</dt>
              <dd>{current.agent}</dd>
              <dt>A pessoa</dt>
              <dd>{current.human}</dd>
            </dl>
          </div>
          <button type="button" className="button ghost" onClick={() => go(next)}>
            {next === 0 ? `Fechar o ciclo: ${cycle.steps[0].name}` : `Próxima etapa: ${cycle.steps[next].name}`}
          </button>
        </div>
      </div>
    </section>
  );
}
