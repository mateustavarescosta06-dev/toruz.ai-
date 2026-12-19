/** WhatsApp comercial, só dígitos, com 55 e DDD. */
export const whatsapp = "5511941513201";

export const nav = [
  { href: "#plataforma", label: "Plataforma" },
  { href: "#setores", label: "Setores" },
  { href: "#como", label: "Como trabalhamos" },
  { href: "#equipe", label: "Equipe" },
];

/** O final do título da abertura, que troca sozinho. */
export const heroWords = ["aviação executiva", "distribuição", "brokers", "indústria"];

export type Sector = { id: string; name: string; card: string; motto: string; photo: string; cycle?: string };

/** Setores: cards do carrossel e abas. Frases são capacidades, não casos de clientes. */
export const sectors: Sector[] = [
  { id: "aviacao", name: "Aviação executiva", card: "Agentes que cotam, preparam e faturam cada voo.", motto: "Segurança, prazo e rastreabilidade", photo: "aviacao", cycle: "voo" },
  { id: "distribuicao", name: "Distribuição", card: "Agentes que ligam pedido, estoque e nota.", motto: "Pedido, estoque e margem", photo: "distribuicao" },
  { id: "brokers", name: "Brokers", card: "Agentes que comparam cotações e montam a proposta.", motto: "Cotação, velocidade e confiança", photo: "combustivel" },
  { id: "industria", name: "Indústria", card: "Agentes que acompanham ordens de serviço e manutenção.", motto: "Ordem, custo e manutenção", photo: "industria", cycle: "servico" },
];

export const areas = ["Financeiro", "Compras", "Estoque", "Documentos", "Operação", "Comercial", "Gestão"];

export type Step = { name: string; agent: string; human: string };
export type Cycle = { id: string; label: string; steps: Step[] };

/** Exemplos ilustrativos, não são casos de clientes. Cada ciclo tem sempre sete etapas. */
export const cycles: Cycle[] = [
  {
    id: "voo",
    label: "Voo fretado",
    steps: [
      { name: "Cotação", agent: "O agente lê o pedido do cliente, verifica aeronave e equipe e monta a proposta.", human: "O comercial aprova o preço." },
      { name: "Preparação", agent: "O agente cota o combustível por aeroporto e confere os documentos da aeronave e dos pilotos.", human: "A coordenação libera o voo." },
      { name: "Voo", agent: "O agente recebe o relatório do piloto e registra horas, consumo e ocorrências.", human: "O piloto envia o relatório." },
      { name: "Faturamento", agent: "O agente lê o relatório do voo e prepara a nota com os valores do contrato.", human: "O financeiro confere e emite." },
      { name: "Manutenção", agent: "O agente soma as horas voadas e programa as próximas inspeções no hangar.", human: "O chefe de manutenção confirma as datas." },
      { name: "Compras", agent: "O agente transforma a peça em falta em cotação com vários fornecedores.", human: "Suprimentos escolhe e aprova o pedido." },
      { name: "Painel", agent: "O agente reúne custo, receita e pendências do voo e devolve a aeronave à agenda.", human: "A diretoria acompanha em um só lugar." },
    ],
  },
  {
    id: "servico",
    label: "Ordem de serviço",
    steps: [
      { name: "Orçamento", agent: "O agente lê o pedido que chegou por e‑mail ou WhatsApp e monta o orçamento.", human: "O comercial aprova o preço." },
      { name: "Agenda", agent: "O agente cruza equipe, ferramentas e prazo e propõe a data do serviço.", human: "A coordenação confirma a escala." },
      { name: "Execução", agent: "O agente recebe o relatório de campo e registra horas, peças e ocorrências.", human: "O técnico envia o relatório." },
      { name: "Faturamento", agent: "O agente lê o relatório e prepara a nota com os valores combinados.", human: "O financeiro confere e emite." },
      { name: "Estoque", agent: "O agente dá baixa nas peças usadas e avisa o que chegou ao ponto de reposição.", human: "O almoxarifado confere a contagem." },
      { name: "Compras", agent: "O agente pede cotação aos fornecedores e compara preço e prazo.", human: "Suprimentos escolhe e aprova o pedido." },
      { name: "Painel", agent: "O agente reúne custo, margem e pendências da ordem e atualiza a próxima agenda.", human: "A diretoria acompanha em um só lugar." },
    ],
  },
];

/** Catálogo de módulos do brand book. A ordem é a das correntes de luz, de cima para baixo. */
export const modules = [
  { name: "Financeiro e fiscal", does: "Emite notas a partir do evento da operação, concilia recebimentos e cobra atrasos." },
  { name: "Compras e cotações", does: "Pede cotação a fornecedores, compara preço e prazo e monta o pedido para aprovação." },
  { name: "Estoque e ferramentas", does: "Registra entradas e saídas, controla calibração e avisa o ponto de reposição." },
  { name: "Documentos", does: "Arquiva e lê documentos, avisa vencimentos com antecedência e monta dossiês de auditoria." },
  { name: "Operação e agenda", does: "Programa equipe, recursos e turnos e consolida os relatórios de campo." },
  { name: "Comercial", does: "Responde pedidos de orçamento, qualifica clientes e agenda." },
  { name: "Painel de gestão", does: "Reúne os números de todas as áreas em uma visão semanal para a diretoria." },
];

export const phases = [
  { name: "Diagnóstico", time: "2 a 4 semanas", does: "Entrevista com cada área, mapa de processos e as oportunidades em ordem, por horas e reais.", terms: "Valor fixo, abatido se você contratar a construção." },
  { name: "Construção", time: "Ciclos de 2 semanas", does: "Um módulo por vez em produção, ligado ao ERP, ao emissor de notas, ao e‑mail, ao WhatsApp e às planilhas.", terms: "Pago por marco entregue." },
  { name: "Toruz Ops", time: "Todo mês", does: "Monitoramento, correções, novos agentes e um relatório mensal das horas devolvidas à equipe.", terms: "Mensalidade fixa por escopo." },
];



export type Case = { name: string; text: string; photo: string };

/** Cards do carrossel: perfis de cliente, com as mesmas cenas do vídeo da abertura. Capacidades, não casos reais. */
export const cases: Case[] = [
  { name: "Aviação executiva", text: "Agentes que cotam, preparam e faturam cada voo.", photo: "aviacao" },
  { name: "Logística", text: "Agentes que acompanham cada entrega, do pedido à nota.", photo: "logistica" },
  { name: "Distribuição", text: "Agentes que ligam pedido, estoque e nota.", photo: "distribuicao" },
  { name: "Terminais de combustível", text: "Agentes que conferem os tanques e programam os carregamentos.", photo: "tanques" },
  { name: "Manutenção", text: "Agentes que acompanham ordens de serviço e inspeções.", photo: "industria" },
  { name: "Metalurgia", text: "Agentes que transformam pedidos em ordens de produção.", photo: "metalurgia" },
  { name: "Brokers", text: "Agentes que comparam cotações e montam a proposta.", photo: "combustivel" },
  { name: "Centros de distribuição", text: "Agentes que agendam docas e conferem cada carga.", photo: "doca" },
];

/** O que as etiquetas da faixa do produto digitam: tarefas curtas de agentes, tiradas dos módulos. */
export const agentTasks = [
  "Cotação de voo enviada",
  "Nota fiscal emitida",
  "Recebimento conciliado",
  "Pedido de compra montado",
  "Estoque abaixo do mínimo",
  "Calibração vencendo em 7 dias",
  "Dossiê de auditoria pronto",
  "Escala da equipe proposta",
  "Orçamento respondido",
  "Painel semanal atualizado",
];
