/** WhatsApp comercial, só dígitos, com 55 e DDD. */
export const whatsapp = "5511941513201";

export const nav = [
  { href: "#ciclo", label: "O ciclo" },
  { href: "#modulos", label: "Módulos" },
  { href: "#controle", label: "Controle" },
  { href: "#etapas", label: "Como trabalhamos" },
];

export type Step = { name: string; agent: string; human: string };
export type Cycle = { id: string; label: string; steps: Step[] };

/** Exemplos ilustrativos, não são casos de clientes. Cada ciclo tem sempre sete etapas. */
export const cycles: Cycle[] = [
  {
    id: "voo",
    label: "Um voo fretado",
    steps: [
      { name: "Cotação", agent: "Lê o pedido do cliente, verifica aeronave e equipe e monta a proposta.", human: "O comercial aprova o preço." },
      { name: "Preparação", agent: "Cota o combustível por aeroporto e confere os documentos da aeronave e dos pilotos.", human: "A coordenação libera o voo." },
      { name: "Voo", agent: "Recebe o relatório do piloto e registra horas, consumo e ocorrências.", human: "O piloto envia o relatório." },
      { name: "Faturamento", agent: "Lê o relatório do voo e prepara a nota com os valores do contrato.", human: "O financeiro confere e emite." },
      { name: "Manutenção", agent: "Soma as horas voadas e programa as próximas inspeções no hangar.", human: "O chefe de manutenção confirma as datas." },
      { name: "Compras", agent: "Transforma a peça em falta em cotação com vários fornecedores.", human: "Suprimentos escolhe e aprova o pedido." },
      { name: "Painel", agent: "Reúne custo, receita e pendências do voo e devolve a aeronave à agenda.", human: "A diretoria acompanha em um só lugar." },
    ],
  },
  {
    id: "servico",
    label: "Uma ordem de serviço",
    steps: [
      { name: "Orçamento", agent: "Lê o pedido que chegou por e‑mail ou WhatsApp e monta o orçamento.", human: "O comercial aprova o preço." },
      { name: "Agenda", agent: "Cruza equipe, ferramentas e prazo e propõe a data do serviço.", human: "A coordenação confirma a escala." },
      { name: "Execução", agent: "Recebe o relatório de campo e registra horas, peças e ocorrências.", human: "O técnico envia o relatório." },
      { name: "Faturamento", agent: "Lê o relatório e prepara a nota com os valores combinados.", human: "O financeiro confere e emite." },
      { name: "Estoque", agent: "Dá baixa nas peças usadas e avisa o que chegou ao ponto de reposição.", human: "O almoxarifado confere a contagem." },
      { name: "Compras", agent: "Pede cotação aos fornecedores e compara preço e prazo.", human: "Suprimentos escolhe e aprova o pedido." },
      { name: "Painel", agent: "Reúne custo, margem e pendências da ordem e atualiza a próxima agenda.", human: "A diretoria acompanha em um só lugar." },
    ],
  },
];

export const modules = [
  { area: "Financeiro e fiscal", today: "Notas digitadas à mão, cruzando relatórios", system: "Nota preparada a partir do evento da operação, recebimentos conciliados e atrasos cobrados" },
  { area: "Compras e cotações", today: "Preço pedido a um fornecedor por vez, por e‑mail e telefone", system: "Cotações em paralelo, com preço e prazo comparados e o pedido pronto para aprovar" },
  { area: "Estoque, peças e ferramentas", today: "Planilha que só é atualizada quando alguém lembra", system: "Entradas, saídas e calibração registradas, com aviso no ponto de reposição" },
  { area: "Documentos e conformidade", today: "Vencimentos guardados na memória de uma pessoa", system: "Documentos lidos e arquivados, vencimentos avisados antes e dossiê de auditoria montado" },
  { area: "Operação e agenda", today: "Escala montada no grupo de WhatsApp", system: "Equipe, recursos e turnos programados, com os relatórios de campo reunidos" },
  { area: "Comercial e atendimento", today: "Orçamento que espera alguém ter tempo", system: "Pedido respondido, cliente qualificado e visita agendada" },
  { area: "Painel de gestão", today: "Números juntados na véspera da reunião", system: "Visão semanal de todas as áreas para a diretoria" },
];

export const quotes = [
  { supplier: "Fornecedor A", price: "R$ 1.480,00", term: "2 dias" },
  { supplier: "Fornecedor B", price: "R$ 1.240,00", term: "3 dias", pick: true },
  { supplier: "Fornecedor C", price: "R$ 1.190,00", term: "12 dias" },
];
