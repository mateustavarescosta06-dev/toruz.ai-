"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AgentScene } from "@/components/AgentScene";
import { services } from "@/lib/content";

/** Cor de cada área, no espectro suave da marca. */
const HUES = ["#e5483f", "#f08a32", "#e0b23a", "#4fb25c", "#2f9e8f", "#3a86d8", "#5b6fe0", "#8b62d6", "#c4568f"];

/**
 * Um agente em cada área, como a Wonderful mostra os dela: à esquerda uma lista em que só a área ativa
 * se abre com a descrição; à direita um cartão de céu embaçado, com a esfera do agente, as ferramentas
 * da área flutuando e a janela em que o agente escreve o que está fazendo. A rolagem passa pelas áreas;
 * um clique numa área leva até ela.
 */
export function AreasFlow() {
  const track = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  // A rolagem escolhe a área e diz quanto dela já passou (--q).
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const range = el.offsetHeight - window.innerHeight;
      const p = range > 0 ? Math.min(0.9999, Math.max(0, -r.top / range)) : 0;
      const at = p * services.length;
      el.style.setProperty("--q", (at - Math.floor(at)).toFixed(4));
      setNow(Math.floor(at));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  /** Leva a rolagem até o começo de uma área. */
  const go = (k: number) => {
    const el = track.current;
    if (!el) return;
    const range = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY + range * ((k + 0.08) / services.length);
    window.scrollTo({ top, behavior: "smooth" });
  };

  // No celular a lista é uma fileira: mantém a área atual à vista.
  useEffect(() => {
    const item = list.current?.children[now] as HTMLElement | undefined;
    const box = list.current;
    if (item && box && box.scrollWidth > box.clientWidth) box.scrollTo({ left: item.offsetLeft - 20, behavior: "smooth" });
  }, [now]);

  const s = services[now];
  const hue = HUES[now % HUES.length];

  return (
    <section className="flow-sec" aria-labelledby="flow-titulo">
      <div className="w-wrap flow-intro" data-reveal>
        <h2 id="flow-titulo">Um agente em cada parte da empresa.</h2>
        <p>Eles cuidam do trabalho do dia a dia. As decisões continuam com a sua equipe.</p>
      </div>
      <div ref={track} className="flow" style={{ "--n": services.length } as CSSProperties}>
        <div className="flow-stage">
          <div className="w-wrap flow-grid">
            <ol ref={list} className="flow-list">
              {services.map((x, k) => (
                <li key={x.name} data-now={k === now || undefined} data-past={k < now || undefined} style={{ "--hue": HUES[k % HUES.length] } as CSSProperties}>
                  <span className="flow-rule" aria-hidden="true" />
                  <button type="button" className="flow-name" aria-current={k === now || undefined} onClick={() => go(k)}>
                    {x.name}
                  </button>
                  <div className="flow-desc">
                    <p>{x.lead}</p>
                  </div>
                </li>
              ))}
            </ol>

            <p className="flow-lead-m" key={`m-${s.name}`}>{s.lead}</p>

            <AgentScene name={s.name} tools={s.tools} tasks={s.tasks} hue={hue} />
          </div>
        </div>
      </div>
    </section>
  );
}
