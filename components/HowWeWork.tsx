"use client";

import { useState } from "react";
import { Rules } from "@/components/Rules";
import { phases } from "@/lib/content";

/** O que cada etapa entrega, em uma frase e três etiquetas (as etiquetas repetem o que a etapa já diz, inclusive a condição). */
const detail = [
  { lead: "Descobrir onde os agentes valem a pena.", tags: ["Entrevistas com cada área", "Mapa de processos", "Valor fixo, abatido na construção"] },
  { lead: "Um módulo por vez, já em produção.", tags: ["Ciclos de 2 semanas", "ERP, notas, e‑mail e WhatsApp", "Pago por marco entregue"] },
  { lead: "Operar, medir e melhorar todo mês.", tags: ["Monitoramento", "Correções e novos agentes", "Mensalidade fixa por escopo"] },
];

/**
 * Como trabalhamos, no desenho da página de implantação da Wonderful: título, seletor de etapas, uma frase,
 * a barra que anda com a etapa e o prazo em azul, a descrição e três etiquetas. Depois, as regras de controle
 * numa grade de quatro, com ícones de linha.
 */
export function HowWeWork() {
  const [k, setK] = useState(0);
  const f = phases[k];
  const d = detail[k];

  return (
    <>
      <section id="como" className="w-sec how" aria-labelledby="como-titulo">
        <div className="w-wrap">
          <h2 id="como-titulo" data-reveal>Do diagnóstico à operação, uma etapa de cada vez.</h2>
          <div className="how-tabs" role="tablist" aria-label="Etapas">
            {phases.map((p, i) => (
              <button key={p.name} type="button" role="tab" aria-selected={i === k} aria-controls="como-etapa" onClick={() => setK(i)}>
                Etapa {String(i + 1).padStart(2, "0")}
              </button>
            ))}
          </div>
          <div id="como-etapa" className="how-step" role="tabpanel" aria-live="polite">
            <p className="how-lead" key={`l${k}`}><span>{f.name}.</span> {d.lead}</p>
            <div className="how-bar">
              <span className="how-track"><i style={{ width: `${((k + 1) / phases.length) * 100}%` }} /></span>
              <span className="how-time" key={`t${k}`}>{f.time}</span>
            </div>
            <p className="how-desc" key={`d${k}`}>{f.does}</p>
            <ul className="how-tags" key={`g${k}`}>
              {d.tags.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <Rules />
    </>
  );
}
