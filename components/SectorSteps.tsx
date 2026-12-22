"use client";

import { useState } from "react";
import type { Step } from "@/lib/content";

/**
 * As etapas do setor, como o "Connect every step…" da Wonderful: a sanfona de fios finos de um lado e, do outro,
 * a foto da etapa aberta. Etapas vizinhas com a mesma foto não trocam a imagem.
 */
export function SectorSteps({ title, steps, photos }: { title: string; steps: Step[]; photos: string[] }) {
  const [now, setNow] = useState(0);
  const unique = [...new Set(photos)];

  return (
    <>
      <div className="sx-steps-head" data-reveal>
        <h2 id="etapas-titulo">{title}</h2>
        <p>Exemplo ilustrativo de como os agentes e a equipe dividem o trabalho.</p>
      </div>
      <div className="sx-steps">
        <ol className="steps-list">
          {steps.map((st, k) => (
            <li key={st.name} data-open={k === now || undefined}>
              <button type="button" aria-expanded={k === now} onClick={() => setNow(k)}>{st.name}</button>
              <div className="steps-body">
                <div>
                  <p>{st.agent}</p>
                  <p className="steps-human">{st.human}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div className="sx-photo" aria-hidden="true">
          {unique.map((p) => <img key={p} src={`/fotos/${p}.webp`} alt="" loading="lazy" data-on={photos[now] === p || undefined} />)}
        </div>
      </div>
    </>
  );
}
