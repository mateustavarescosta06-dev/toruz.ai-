"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { whatsapp } from "@/lib/content";
import { bill, hourlyCost, readNumber, REGIMES, startTasks, WEEKS, workedHours, type Regime, type Task, type Week } from "@/lib/cost";

const whole = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const one = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

/** Um número dentro do texto: digita, usa as setas ou arrasta para os lados. */
function Num({ label, value, max, step = 1, onChange }: { label: string; value: number; max: number; step?: number; onChange: (n: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const drag = useRef<{ x: number; from: number; on: boolean } | null>(null);
  const fit = (n: number) => Math.min(max, Math.max(0, n));
  const text = draft ?? whole.format(value);
  return (
    <input className="bill-num" type="text" inputMode="numeric" autoComplete="off" aria-label={label} value={text} style={{ width: `${Math.max(1, text.length) + 0.35}ch` }}
      onChange={(e) => {
        const n = readNumber(e.target.value);
        setDraft(e.target.value.replace(/[^\d.,]/g, "").slice(0, 10));
        onChange(fit(n ?? 0));
      }}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={() => setDraft(null)}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        const way = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0;
        if (!way) return;
        e.preventDefault();
        setDraft(null);
        onChange(fit(value + way * step * (e.shiftKey ? 10 : 1)));
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse" || document.activeElement === e.currentTarget) return;
        drag.current = { x: e.clientX, from: value, on: false };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.x;
        if (!d.on && Math.abs(dx) < 4) return;
        d.on = true;
        e.currentTarget.blur();
        onChange(fit(d.from + Math.round(dx / 4) * step));
      }}
      onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} />
  );
}

/** O total como um mostrador: cada algarismo rola até o novo valor. */
function Reel({ value }: { value: number }) {
  const chars = [...whole.format(value)];
  return (
    <span className="reel" aria-hidden="true">
      {chars.map((c, i) => {
        const place = chars.length - i;
        return /\d/.test(c)
          ? <span key={place} className="reel-digit"><span style={{ "--n": Number(c) } as CSSProperties}>{Array.from({ length: 10 }, (_, n) => <i key={n}>{n}</i>)}</span></span>
          : <span key={place}>{c}</span>;
      })}
    </span>
  );
}

function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <span className="bill-choice" role="group" aria-label={label}>
      {options.map(([v, name]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{name}</button>)}
    </span>
  );
}

/**
 * A conta do trabalho repetido, tarefa por tarefa: quantas por mês, quantos minutos, quanto custa. O custo da hora
 * sai do salário com 13º, férias e encargos do regime (lib/cost.ts). Mostra o gasto de hoje, nunca uma economia.
 */
export function CostCalculator() {
  const [tasks, setTasks] = useState<Task[]>(startTasks);
  const [salary, setSalary] = useState(3000);
  const [benefits, setBenefits] = useState(700);
  const [regime, setRegime] = useState<Regime>("lucro");
  const [week, setWeek] = useState<Week>(42);
  const [span, setSpan] = useState<"ano" | "mes">("ano");

  const hour = hourlyCost(salary, benefits, regime, week);
  const b = bill(tasks, hour, week);
  const top = Math.max(1, ...b.lines.map((l) => l.cost));
  const per = span === "ano" ? 1 : 12;
  // Soma as linhas como aparecem, para a conta fechar também por mês.
  const total = b.lines.reduce((n, l) => n + Math.round(l.cost / per), 0);
  const edit = (id: string, change: Partial<Task>) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...change } : t)));
  const own = tasks.filter((t) => t.own).length;

  const summary = `Total de ${whole.format(total)} reais por ${span === "ano" ? "ano" : "mês"}, em ${whole.format(b.hours / per)} horas.`;
  const [said, setSaid] = useState("");
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const id = window.setTimeout(() => setSaid(summary), 700);
    return () => window.clearTimeout(id);
  }, [summary]);

  const used = b.lines.filter((l) => l.cost > 0);
  const message = [
    "Olá! Montei a conta do trabalho repetido no site da Toruz AI:",
    "",
    ...used.map((l) => `• ${l.name.trim() || "Outra tarefa"}: ${whole.format(l.qty)} por mês, ${whole.format(l.minutes)} min cada = R$ ${whole.format(l.cost)} por ano`),
    "",
    `Total: R$ ${whole.format(b.cost)} e ${whole.format(b.hours)} horas por ano, com a hora a R$ ${cents.format(hour)}.`,
    "",
    "Quero agendar um diagnóstico para saber quanto disso os agentes podem assumir.",
  ].join("\n");

  return (
    <div className="bill" data-dark>
      <picture>
        <source media="(max-width: 860px), (max-aspect-ratio: 1/1)" srcSet="/fotos/equipe-v.webp" />
        <img src="/fotos/equipe.webp" alt="" loading="lazy" />
      </picture>

      <div className="bill-side">
        <h2 id="calc-titulo">Quanto custa o trabalho repetido na sua empresa?</h2>
        <div className="bill-total">
          <p className="sr" role="status">{said}</p>
          <Choice label="Período" value={span} options={[["ano", "Por ano"], ["mes", "Por mês"]]} onChange={setSpan} />
          <p className="bill-money" data-long={total >= 1e6 || undefined}>
            <span className="sr">R$ {whole.format(total)}</span>
            <small aria-hidden="true">R$</small>
            <Reel value={total} />
          </p>
          <p className="bill-people">
            {whole.format(b.hours / per)} horas.{" "}
            {b.people < 0.995 ? `É ${whole.format(b.people * 100)}% do ano de trabalho de uma pessoa.` : `É o trabalho de ${one.format(b.people)} ${b.people < 1.95 ? "pessoa" : "pessoas"} o ano inteiro.`}
          </p>
        </div>
      </div>

      <div className="bill-sheet">
        <ul>
          {b.lines.map((l) => (
            <li key={l.id} data-off={l.cost === 0 || undefined} data-big={l.cost / per >= 1e6 || undefined} style={{ "--part": l.cost / top } as CSSProperties}>
              {l.own
                ? <input className="bill-own" type="text" maxLength={40} aria-label="Nome da tarefa" placeholder="Escreva a tarefa" value={l.name} onChange={(e) => edit(l.id, { name: e.target.value })} />
                : <span className="bill-name">{l.name}</span>}
              <span className="bill-how">
                <Num label={`${l.name || "Outra tarefa"}: quantas por mês`} value={l.qty} max={99999} step={10} onChange={(qty) => edit(l.id, { qty })} /> por mês,{" "}
                <Num label={`${l.name || "Outra tarefa"}: minutos cada`} value={l.minutes} max={600} onChange={(minutes) => edit(l.id, { minutes })} /> min cada
              </span>
              <b>R$ {whole.format(Math.round(l.cost / per))}</b>
            </li>
          ))}
        </ul>
        {own < 3 && <button type="button" className="bill-add" onClick={() => setTasks((ts) => [...ts, { id: `sua-${Date.now()}`, name: "", qty: 50, minutes: 10, own: true }])}>Adicionar outra tarefa</button>}

        <div className="bill-who">
          <p>
            Quem faz isso ganha R$ <Num label="Salário bruto mensal" value={salary} max={60000} step={100} onChange={setSalary} /> por mês, mais R$ <Num label="Benefícios por mês" value={benefits} max={20000} step={50} onChange={setBenefits} /> em benefícios.
          </p>
          <div>
            <Choice label="Regime da empresa" value={regime} options={[["lucro", REGIMES.lucro.name], ["simples", REGIMES.simples.name]]} onChange={setRegime} />
            <Choice label="Horas por semana" value={week} options={WEEKS.map((w) => [w, `${w} h por semana`])} onChange={setWeek} />
          </div>
          <p className="bill-hour"><span>Cada hora custa, de verdade</span> <b>R$ {cents.format(hour)}</b></p>
        </div>

        <a className="pill" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">Levar a conta para o diagnóstico</a>

        <details className="bill-method">
          <summary>Como a conta é feita</summary>
          <p>Cada tarefa é o volume do mês vezes os minutos, em 12 meses. Os números que já aparecem são só um ponto de partida: troque pelos seus.</p>
          <p>O custo da hora soma 12 salários, 13º, terço de férias e benefícios, com {regime === "simples" ? "8% de FGTS, porque no Simples o INSS da empresa já está no DAS (exceto no Anexo IV)" : "35,8% de encargos: INSS 20%, RAT 2%, terceiros 5,8% e FGTS 8%"}. Depois divide pelas {whole.format(workedHours(week))} horas trabalhadas no ano, sem férias e feriados nacionais.</p>
          <p>É o gasto de hoje, não uma promessa de economia. Não entram horas extras, faltas nem rescisão. Nada fica gravado no site: a conta só sai daqui se você enviar a mensagem no WhatsApp.</p>
        </details>
      </div>
    </div>
  );
}
