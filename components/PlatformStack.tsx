"use client";

import { useEffect, useRef, useState } from "react";

/** As camadas, na ordem do desenho: a primeira é a borda que envolve as outras. */
const layers = [
  { name: "Regras e aprovações", text: "Envolvem tudo. Definem o que cada agente faz sozinho, o que espera uma pessoa aprovar e guardam o registro de cada decisão." },
  { name: "Painel de gestão", text: "Os números de todas as áreas numa visão só, com as pendências de cada responsável." },
  { name: "Agentes", text: "Um módulo por área. Eles leem, conferem, preparam e passam o trabalho para o próximo, sem ninguém redigitar." },
  { name: "ERP e notas", text: "Os agentes trabalham com o ERP e o emissor de notas que você já tem. Nada precisa ser trocado para começar." },
  { name: "WhatsApp e e‑mail", text: "Pedidos e relatórios chegam, e avisos saem, pelos canais que a sua equipe e os seus clientes já usam." },
  { name: "Planilhas e documentos", text: "O que ainda vive em planilha, contrato ou certidão entra no mesmo fluxo e avisa antes de vencer." },
];

/**
 * A plataforma em camadas, como o "Complete infrastructure…" do AI OS da Wonderful: a camada ativa acende e o texto
 * muda. Passa sozinha enquanto está na tela; para quando a pessoa escolhe uma.
 */
export function PlatformStack() {
  const box = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const [auto, setAuto] = useState(false);
  const chosen = useRef(false);

  useEffect(() => {
    if (!box.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setAuto(e.isIntersecting && !chosen.current), { threshold: 0.5 });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto) return;
    const id = window.setTimeout(() => setNow((k) => (k + 1) % layers.length), 4200);
    return () => window.clearTimeout(id);
  }, [auto, now]);

  const pick = (k: number) => {
    chosen.current = true;
    setAuto(false);
    setNow(k);
  };

  return (
    <div ref={box} className="pf-card">
      <img src="/fotos/seda.webp" alt="" loading="lazy" />
      <div className="pf-stack" role="tablist" aria-label="Camadas da plataforma" data-all={now === 0 || undefined}>
        {layers.map((l, k) => (
          <button key={l.name} type="button" role="tab" id={`camada-${k}`} aria-selected={k === now} aria-controls="camada-texto" tabIndex={k === now ? 0 : -1}
            className={k === 0 ? "pf-edge" : k < 3 ? "wide" : undefined} onClick={() => pick(k)}
            onKeyDown={(e) => {
              const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const n = (now + step + layers.length) % layers.length;
              pick(n);
              document.getElementById(`camada-${n}`)?.focus();
            }}>
            {l.name}
          </button>
        ))}
      </div>
      <div id="camada-texto" className="pf-text" role="tabpanel" aria-labelledby={`camada-${now}`}>
        <h3 key={`t${now}`}>{layers[now].name}</h3>
        <p key={`p${now}`}>{layers[now].text}</p>
      </div>
    </div>
  );
}
