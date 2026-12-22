"use client";

import { useState } from "react";
import { cycles, sectors } from "@/lib/content";
import { hasPage } from "@/lib/sectorPages";

/**
 * Setores no desenho da Wonderful:
 * - abas e um cartão grande por setor, com o nome no meio e o lema e o botão perto da base (página inicial deles);
 * - logo abaixo, "cada etapa" do setor numa sanfona com fios finos e uma etapa aberta por vez
 *   (o "Connect every step of your banking operations" das páginas de setor deles).
 * As abas só trocam quando a pessoa escolhe, como lá.
 */
export function Sectors() {
  const [now, setNow] = useState(0);
  const [step, setStep] = useState(0);
  const s = sectors[now];
  const cycle = cycles.find((c) => c.id === s.cycle);

  const pick = (n: number) => {
    setNow(n);
    setStep(0);
  };

  return (
    <div>
      <div className="tabs" role="tablist" aria-label="Setores">
        {sectors.map((x, k) => (
          <button key={x.id} type="button" role="tab" id={`tab-${x.id}`} aria-selected={k === now} aria-controls="setor" tabIndex={k === now ? 0 : -1} onClick={() => pick(k)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
              const n = (now + (e.key === "ArrowRight" ? 1 : sectors.length - 1)) % sectors.length;
              pick(n);
              document.getElementById(`tab-${sectors[n].id}`)?.focus();
            }}>
            {x.name}
          </button>
        ))}
      </div>

      <div id="setor" role="tabpanel" aria-labelledby={`tab-${s.id}`}>
        <div className="sector">
          {sectors.map((x, k) => (
            <img key={x.id} src={`/fotos/${x.photo}.webp`} alt="" loading="lazy" data-on={k === now || undefined} />
          ))}
          <h3 className="sector-name" key={`n-${s.id}`}>{s.name}</h3>
          <div className="sector-foot" key={`f-${s.id}`}>
            <p>{s.motto}</p>
            {hasPage(s.id)
              ? <a className="chip-btn" href={`/setores/${s.id}`}>Conhecer o setor</a>
              : <a className="chip-btn" href="#etapas">Ver cada etapa</a>}
          </div>
        </div>

        {cycle && (
          <div id="etapas" className="steps" key={`c-${s.id}`}>
            <div className="steps-head">
              <h3>{cycle.label}, etapa por etapa.</h3>
              <p>Exemplo ilustrativo de como os agentes e a equipe dividem o trabalho.</p>
            </div>
            <ol className="steps-list">
              {cycle.steps.map((st, k) => (
                <li key={st.name} data-open={k === step || undefined}>
                  <button type="button" aria-expanded={k === step} onClick={() => setStep(k)}>
                    {st.name}
                  </button>
                  <div className="steps-body">
                    <div>
                      <p>{st.agent}</p>
                      <p className="steps-human">{st.human}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
