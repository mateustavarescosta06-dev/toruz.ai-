"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { services } from "@/lib/content";

/** Cor de cada área, no espectro suave da marca. */
const HUES = ["#e5483f", "#f08a32", "#e0b23a", "#4fb25c", "#2f9e8f", "#3a86d8", "#5b6fe0", "#8b62d6", "#c4568f"];

type Line = { text: string; approval?: string; shown: string; state: "typing" | "done" | "waiting" | "you" | "team" };

/**
 * Um agente em cada área, como a Wonderful mostra os dela: à esquerda uma lista em que só a área ativa
 * se abre com a descrição; à direita um cartão de céu embaçado, com a esfera do agente, as ferramentas
 * da área flutuando e a janela em que o agente escreve o que está fazendo. A rolagem passa pelas áreas;
 * um clique numa área leva até ela.
 */
export function AreasFlow() {
  const track = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const [lines, setLines] = useState<Line[]>([]);
  const timers = useRef<number[]>([]);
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

  // As tarefas da área atual são digitadas uma a uma; a de aprovação espera um clique ou a equipe.
  useEffect(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    const tasks = services[now].tasks;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) {
      setLines(tasks.map((t) => ({ ...t, shown: t.text, state: t.approval ? "team" : "done" })));
      return;
    }
    setLines([]);
    const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
    let at = 450;
    tasks.forEach((t, k) => {
      later(() => setLines((ls) => [...ls, { ...t, shown: "", state: "typing" }]), at);
      const steps = Math.ceil(t.text.length / 2);
      for (let i = 1; i <= steps; i++) {
        later(() => setLines((ls) => ls.map((l, j) => (j === k ? { ...l, shown: t.text.slice(0, i * 2) } : l))), at + 60 + i * 22);
      }
      at += 60 + steps * 22 + 120;
      later(() => setLines((ls) => ls.map((l, j) => (j === k ? { ...l, shown: t.text, state: t.approval ? "waiting" : "done" } : l))), at);
      if (t.approval) later(() => setLines((ls) => ls.map((l, j) => (j === k && l.state === "waiting" ? { ...l, state: "team" } : l))), at + 4200);
      at += 380;
    });
    return () => timers.current.forEach((t) => window.clearTimeout(t));
  }, [now]);

  const s = services[now];
  const hue = HUES[now % HUES.length];
  const waiting = lines.some((l) => l.state === "waiting");
  const busy = !waiting && (lines.length < s.tasks.length || lines.some((l) => l.state === "typing"));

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

            <div className="flow-scene" style={{ "--hue": hue } as CSSProperties}>
              <span className="flow-sky" aria-hidden="true" />
              <span className="flow-grain" aria-hidden="true" />
              <span className="flow-sphere" aria-hidden="true" />
              {s.tools.map((t, i) => (
                <span key={`${s.name}-${t}`} className="flow-chip" data-i={i} aria-hidden="true">
                  <i>
                    <svg viewBox="0 0 16 16"><path d="M6.5 9.5l3-3M5 7.5L3.8 8.7a2.1 2.1 0 003 3L8 10.5M11 8.5l1.2-1.2a2.1 2.1 0 00-3-3L8 5.5" /></svg>
                  </i>
                  {t}
                </span>
              ))}

              <div className="flow-window" aria-live="polite">
                <header className="flow-head">
                  <span className="flow-lights" aria-hidden="true"><i /><i /><i /></span>
                  <span className="flow-agent">
                    <span className="flow-orb" aria-hidden="true" />
                    <span>{s.name}</span>
                  </span>
                  <span className="flow-live" data-busy={busy || undefined} data-wait={waiting || undefined}>
                    {busy ? "trabalhando" : waiting ? "aguardando aprovação" : "em dia"}
                  </span>
                </header>
                <ul className="flow-lines">
                  {lines.map((l, k) => (
                    <li key={`${s.name}-${k}`} data-state={l.state}>
                      <span className="flow-mark" aria-hidden="true">
                        <svg viewBox="0 0 16 16"><path d="M4.5 8.3l2.3 2.3 4.7-5" /></svg>
                      </span>
                      <span className="flow-text">
                        {l.shown}
                        {l.state === "typing" && <span className="flow-caret" aria-hidden="true" />}
                      </span>
                      <span className="flow-status">
                        {l.state === "done" && "feito pelo agente"}
                        {l.state === "waiting" && (
                          <>
                            {l.approval}
                            <button type="button" onClick={() => setLines((ls) => ls.map((x, j) => (j === k ? { ...x, state: "you" } : x)))}>Aprovar</button>
                          </>
                        )}
                        {l.state === "you" && "aprovado por você"}
                        {l.state === "team" && "aprovado pela equipe"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
