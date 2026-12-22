"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { ServiceTask } from "@/lib/content";

type Line = { text: string; approval?: string; shown: string; state: "typing" | "done" | "waiting" | "you" | "team" };

/**
 * O agente trabalhando: um cartão de céu embaçado com a esfera do agente, as ferramentas flutuando e a janela
 * em que ele escreve o que está fazendo. Recomeça quando as tarefas mudam; com run falso, espera.
 */
export function AgentScene({ name, tools, tasks, hue, run = true }: { name: string; tools: string[]; tasks: ServiceTask[]; hue: string; run?: boolean }) {
  const [lines, setLines] = useState<Line[]>([]);
  const timers = useRef<number[]>([]);

  // As tarefas são digitadas uma a uma; a de aprovação espera um clique ou a equipe.
  useEffect(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    if (!run) return;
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
  }, [tasks, run]);

  const waiting = lines.some((l) => l.state === "waiting");
  const busy = !waiting && (lines.length < tasks.length || lines.some((l) => l.state === "typing"));

  return (
    <div className="flow-scene" style={{ "--hue": hue } as CSSProperties}>
      <span className="flow-sky" aria-hidden="true" />
      <span className="flow-grain" aria-hidden="true" />
      <span className="flow-sphere" aria-hidden="true" />
      {tools.map((t, i) => (
        <span key={`${name}-${t}`} className="flow-chip" data-i={i} aria-hidden="true">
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
            <span>{name}</span>
          </span>
          <span className="flow-live" data-busy={busy || undefined} data-wait={waiting || undefined}>
            {busy ? "trabalhando" : waiting ? "aguardando aprovação" : "em dia"}
          </span>
        </header>
        <ul className="flow-lines">
          {lines.map((l, k) => (
            <li key={`${name}-${k}`} data-state={l.state}>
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
  );
}
