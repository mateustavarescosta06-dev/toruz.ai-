"use client";

import { useEffect, useRef, useState } from "react";
import { cycles } from "@/lib/content";

type Row =
  | { id: number; kind: "agent"; step: string; text: string }
  | { id: number; kind: "approval"; step: string; text: string; state: "waiting" | "you" | "team" };

const MAX = 5;

/**
 * Registro ao vivo de um ciclo de exemplo: o agente faz cada passo e para onde uma pessoa decide.
 * O visitante pode aprovar; sem clique, a equipe aprova em alguns segundos e o ciclo segue.
 * Tudo vem dos ciclos ilustrativos do conteúdo, sem casos reais.
 */
export function AgentFeed() {
  const [rows, setRows] = useState<Row[]>([]);
  const [cycleIdx, setCycleIdx] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const state = useRef({ step: 0, phase: 0 as 0 | 1, id: 0, visible: false, waiting: false });
  const timer = useRef(0);

  const cycle = cycles[cycleIdx % cycles.length];

  const approve = (id: number, who: "you" | "team") => {
    setRows((rs) => rs.map((r) => (r.id === id && r.kind === "approval" && r.state === "waiting" ? { ...r, state: who } : r)));
    state.current.waiting = false;
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = state.current;

    const push = (r: Row) => setRows((rs) => [r, ...rs].slice(0, MAX));
    const tick = () => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(tick, s.waiting ? 400 : 2100);
      if (!s.visible || s.waiting) return;
      const all = cycles[Math.floor(s.step / 7) % cycles.length];
      const st = all.steps[s.step % 7];
      if (s.phase === 0) {
        push({ id: ++s.id, kind: "agent", step: st.name, text: st.agent });
        s.phase = 1;
      } else {
        const id = ++s.id;
        push({ id, kind: "approval", step: st.name, text: st.human, state: "waiting" });
        s.waiting = true;
        // Sem clique do visitante, a equipe aprova sozinha.
        window.setTimeout(() => {
          if (s.waiting) approve(id, "team");
        }, 4200);
        s.phase = 0;
        s.step++;
        if (s.step % 7 === 0) setCycleIdx(Math.floor(s.step / 7));
      }
    };

    if (calm) {
      const st = cycles[0].steps;
      setRows([
        { id: 4, kind: "approval", step: st[1].name, text: st[1].human, state: "team" },
        { id: 3, kind: "agent", step: st[1].name, text: st[1].agent },
        { id: 2, kind: "approval", step: st[0].name, text: st[0].human, state: "team" },
        { id: 1, kind: "agent", step: st[0].name, text: st[0].agent },
      ]);
      return;
    }

    const io = new IntersectionObserver(([e]) => {
      s.visible = e.isIntersecting;
    });
    io.observe(el);
    timer.current = window.setTimeout(tick, 600);
    return () => {
      io.disconnect();
      window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <div ref={box} className="feed" aria-live="polite">
      <div className="feed-head">
        <span className="live-dot" aria-hidden="true" />
        <span>{cycle.label}</span>
        <span className="feed-sub">registro do ciclo</span>
      </div>
      <ol className="feed-list">
        {rows.map((r) =>
          r.kind === "agent" ? (
            <li key={r.id} className="feed-row">
              <span className="who agent" aria-hidden="true" />
              <div>
                <p className="feed-step">{r.step} <em>agente</em></p>
                <p>{r.text}</p>
              </div>
              <span className="feed-state done">Feito</span>
            </li>
          ) : (
            <li key={r.id} className={`feed-row approval${r.state === "waiting" ? " waiting" : ""}`}>
              <span className="who person" aria-hidden="true" />
              <div>
                <p className="feed-step">{r.step} <em>aprovação</em></p>
                <p>{r.text}</p>
              </div>
              {r.state === "waiting" ? (
                <button type="button" className="chip-btn" onClick={() => approve(r.id, "you")}>Aprovar</button>
              ) : (
                <span className="feed-state ok">{r.state === "you" ? "Aprovado por você" : "Aprovado"}</span>
              )}
            </li>
          ),
        )}
      </ol>
    </div>
  );
}
