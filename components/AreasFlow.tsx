"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { services } from "@/lib/content";

/** Cor de cada área, no arco-íris da marca. */
const HUES = ["#e5483f", "#f08a32", "#e0b23a", "#4fb25c", "#2f9e8f", "#3a86d8", "#5b6fe0", "#8b62d6", "#c4568f"];

type Line = { text: string; approval?: string; shown: string; state: "typing" | "done" | "waiting" | "you" | "team" };

/**
 * O que os agentes fazem, área por área, dentro da própria página: a seção fica presa enquanto a rolagem
 * passa pelas áreas. À esquerda a lista; à direita as tarefas daquela área são digitadas linha a linha,
 * na tipografia da página, e uma delas para e pede aprovação.
 */
export function AreasFlow() {
  const section = useRef<HTMLElement>(null);
  const [now, setNow] = useState(0);
  const [lines, setLines] = useState<Line[]>([]);
  const timers = useRef<number[]>([]);
  const list = useRef<HTMLOListElement>(null);

  // A rolagem escolhe a área.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const range = el.offsetHeight - window.innerHeight;
      const p = range > 0 ? Math.min(0.999, Math.max(0, -r.top / range)) : 0;
      el.style.setProperty("--p", p.toFixed(4));
      setNow(Math.floor(p * services.length));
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
    let at = 250;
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

  return (
    <section ref={section} className="flow" style={{ "--n": services.length } as CSSProperties} aria-labelledby="flow-titulo">
      <div className="flow-stage">
        <div className="w-wrap flow-grid">
          <div className="flow-left">
            <p className="kicker" id="flow-titulo">O que os agentes fazem, área por área</p>
            <ol ref={list} className="flow-list">
              {services.map((x, k) => (
                <li key={x.name} data-now={k === now || undefined} data-past={k < now || undefined} style={{ "--hue": HUES[k % HUES.length] } as CSSProperties}>
                  {x.name}
                </li>
              ))}
            </ol>
            <span className="flow-bar" aria-hidden="true" />
          </div>
          <div className="flow-right" style={{ "--hue": hue } as CSSProperties} aria-live="polite">
            <p className="flow-lead" key={s.name}>{s.lead}</p>
            <ul className="flow-lines">
              {lines.map((l, k) => (
                <li key={`${s.name}-${k}`} data-state={l.state}>
                  <span className="flow-mark" aria-hidden="true" />
                  <span className="flow-text">
                    {l.shown}
                    {l.state === "typing" && <span className="flow-caret" aria-hidden="true" />}
                  </span>
                  <span className="flow-status">
                    {l.state === "done" && "feito pelo agente"}
                    {l.state === "waiting" && (
                      <>
                        {l.approval} ·{" "}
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
    </section>
  );
}
