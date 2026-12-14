"use client";

import { useState } from "react";
import { cycles } from "@/lib/content";
import { BEAT } from "@/lib/scene/script";
import { STAGES } from "@/lib/scene/shapes";
import { goTo } from "./Stage";

const at = (k: number) => BEAT.cycle + k * BEAT.step;

/** As sete etapas do ciclo. Cada uma aparece quando passa pelo topo do anel. */
export function CycleSteps() {
  const [pick, setPick] = useState(0);
  const { steps } = cycles[pick];

  return (
    <>
      <div className="cycle-text wrap">
        <div className="pick" role="group" aria-label="Escolha o exemplo">
          <span>Exemplo:</span>
          {cycles.map((c, i) => (
            <button key={c.id} type="button" aria-pressed={i === pick} onClick={() => setPick(i)}>
              {c.label}
            </button>
          ))}
        </div>
        <ol className="steps">
          {steps.map((s, k) => (
            <li key={k} data-show={[k ? at(k) - 0.06 : at(0) - 0.3, k ? at(k) + 0.02 : at(0) - 0.1, at(k + 1) - 0.12, at(k + 1) - 0.05].map((n) => n.toFixed(3)).join(" ")}>
              <h3>{s.name}</h3>
              <p>{s.agent}</p>
              <p className="human">{s.human}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="tags" aria-hidden="true">
        {steps.slice(0, STAGES).map((s, k) => (
          <span key={k} className="tag stage-tag" data-tag={`stage:${k}`}>
            <button type="button" tabIndex={-1} onClick={() => goTo(at(k) + 0.02)} data-show={`${(at(k) - 0.48).toFixed(2)} ${(at(k) - 0.4).toFixed(2)} ${(at(k) - 0.18).toFixed(2)} ${(at(k) - 0.08).toFixed(2)}`}>
              {s.name}
            </button>
          </span>
        ))}
      </div>
    </>
  );
}
