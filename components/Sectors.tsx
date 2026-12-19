"use client";

import { useEffect, useRef, useState } from "react";
import { cycles, sectors } from "@/lib/content";

/** Abas por setor com a foto grande, como o "Deep in regulated…" da Wonderful. O ciclo de exemplo abre por cima. */
export function Sectors() {
  const [now, setNow] = useState(0);
  const [cycleId, setCycleId] = useState<string | null>(null);
  const [paused, setPaused] = useState(true);
  const [touched, setTouched] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const s = sectors[now];
  const cycle = cycles.find((c) => c.id === cycleId);

  // As abas passam sozinhas a cada 6 s enquanto a seção está na tela, sem o mouse em cima e sem o ciclo aberto.
  // Depois que a pessoa escolhe uma aba, param.
  useEffect(() => {
    const el = wrap.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let inView = false;
    let hover = false;
    const update = () => setPaused(!inView || hover);
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      update();
    }, { threshold: 0.4 });
    io.observe(el);
    const enter = () => { hover = true; update(); };
    const leave = () => { hover = false; update(); };
    el.addEventListener("mouseenter", enter);
    el.addEventListener("mouseleave", leave);
    return () => {
      io.disconnect();
      el.removeEventListener("mouseenter", enter);
      el.removeEventListener("mouseleave", leave);
    };
  }, []);

  const running = !paused && !touched && !cycleId;
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setNow((n) => (n + 1) % sectors.length), 6000);
    return () => window.clearTimeout(id);
  }, [running, now]);

  const open = (id: string) => {
    setCycleId(id);
    dialog.current?.showModal();
  };

  return (
    <div ref={wrap}>
      <div className="tabs" role="tablist" aria-label="Setores">
        {sectors.map((x, k) => (
          <button key={x.id} type="button" role="tab" id={`tab-${x.id}`} aria-selected={k === now} aria-controls="setor" tabIndex={k === now ? 0 : -1} onClick={() => { setNow(k); setTouched(true); }}
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
              const n = (now + (e.key === "ArrowRight" ? 1 : sectors.length - 1)) % sectors.length;
              setNow(n);
              setTouched(true);
              document.getElementById(`tab-${sectors[n].id}`)?.focus();
            }}>
            {x.name}
            {k === now && running && <span key={now} className="tab-time" aria-hidden="true" />}
          </button>
        ))}
      </div>
      <div id="setor" className="sector" role="tabpanel" aria-labelledby={`tab-${s.id}`}>
        {sectors.map((x, k) => (
          <img key={x.id} src={`/fotos/${x.photo}.webp`} alt="" loading="lazy" data-on={k === now || undefined} />
        ))}
        <div className="sector-copy" key={s.id}>
          <h3>{s.name}</h3>
          <p>{s.motto}</p>
          {s.cycle ? (
            <button type="button" className="chip-btn" onClick={() => open(s.cycle!)}>Ver o ciclo</button>
          ) : (
            <a className="chip-btn" href="#diagnostico">Agendar diagnóstico</a>
          )}
        </div>
      </div>
      <dialog ref={dialog} className="cycle" aria-labelledby="ciclo-titulo" onClose={() => setCycleId(null)}>
        {cycle && (
          <>
            <div className="cycle-head">
              <h3 id="ciclo-titulo">{cycle.label}: o ciclo em sete etapas</h3>
              <button type="button" aria-label="Fechar" onClick={() => dialog.current?.close()}>×</button>
            </div>
            <p className="cycle-note">Exemplo ilustrativo de como os agentes e a equipe dividem o trabalho.</p>
            <ol>
              {cycle.steps.map((st, k) => (
                <li key={st.name}>
                  <span className="n">{String(k + 1).padStart(2, "0")}</span>
                  <div>
                    <h4>{st.name}</h4>
                    <p>{st.agent}</p>
                    <p className="human">{st.human}</p>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}
      </dialog>
    </div>
  );
}
