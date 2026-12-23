/**
 * A conta do trabalho repetido: volume x minutos de cada tarefa, pelo custo real da hora de quem faz.
 * Regras conferidas em 23/12/2026. Revisar em 16/12/2027, quando a jornada máxima cai para 40 horas.
 */

/** Jornadas semanais oferecidas. 42 h é o limite desde 16/12/2026 (Emenda Constitucional 141/2026). */
export const WEEKS = [42, 40] as const;
export type Week = (typeof WEEKS)[number];

/** Encargos sobre a folha. Anexo IV do Simples também paga INSS patronal e não entra aqui. */
export const REGIMES = {
  /** Anexos I, II, III e V: o INSS patronal já está no DAS; resta o FGTS. */
  simples: { name: "Simples Nacional", rate: 0.08 },
  /** INSS patronal 20% + RAT 2% (varia de 1% a 3%) + terceiros 5,8% + FGTS 8%. */
  lucro: { name: "Lucro Presumido ou Real", rate: 0.358 },
} as const;
export type Regime = keyof typeof REGIMES;

/** 2027: 261 dias de segunda a sexta, menos 7 feriados nacionais que caem neles. */
const BUSINESS_DAYS = 254;
/** 30 dias corridos de férias, em dias úteis. */
const VACATION_DAYS = (30 / 7) * 5;

/** Horas que uma pessoa trabalha de fato no ano, sem férias e feriados. */
export const workedHours = (week: Week) => (BUSINESS_DAYS - VACATION_DAYS) * (week / 5);

/** 12 salários (as férias estão num deles), 13º e o terço de férias, com os encargos, mais os benefícios. */
export const yearlyCost = (salary: number, benefits: number, regime: Regime) => salary * (12 + 1 + 1 / 3) * (1 + REGIMES[regime].rate) + benefits * 12;

export const hourlyCost = (salary: number, benefits: number, regime: Regime, week: Week) => yearlyCost(salary, benefits, regime) / workedHours(week);

export type Task = { id: string; name: string; qty: number; minutes: number; own?: boolean };

/** O gasto por ano, tarefa por tarefa. O total soma as linhas já arredondadas, para a conta fechar na tela. */
export function bill(tasks: Task[], hour: number, week: Week) {
  const lines = tasks.map((t) => {
    const hours = (t.qty * t.minutes * 12) / 60;
    return { ...t, hours, cost: Math.round(hours * hour) };
  });
  const hours = lines.reduce((n, l) => n + l.hours, 0);
  return { lines, hours, cost: lines.reduce((n, l) => n + l.cost, 0), people: hours / workedHours(week) };
}

/** Lê um número inteiro como se escreve no Brasil: "7.850,00" é 7850. Vazio ou sem dígitos devolve null. */
export function readNumber(text: string) {
  const digits = text.replace(/[,.]\d{0,2}$/, "").replace(/\D/g, "").slice(0, 7);
  return digits ? Number(digits) : null;
}

/** Pontos de partida: a pessoa troca pelos números dela. */
export const startTasks: Task[] = [
  { id: "notas", name: "Notas lançadas", qty: 200, minutes: 5 },
  { id: "pedidos", name: "Pedidos digitados", qty: 300, minutes: 4 },
  { id: "cotacoes", name: "Cotações comparadas", qty: 40, minutes: 30 },
  { id: "cobrancas", name: "Cobranças e lembretes", qty: 120, minutes: 4 },
  { id: "documentos", name: "Documentos conferidos", qty: 150, minutes: 5 },
  { id: "relatorios", name: "Relatórios e planilhas", qty: 20, minutes: 45 },
];
