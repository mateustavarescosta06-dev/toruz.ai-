/** WhatsApp comercial, só dígitos, com 55 e DDD. */
export const whatsapp = "5511941513201";

export const nav = [
  { href: "#plataforma", label: "Plataforma" },
  { href: "#setores", label: "Setores" },
  { href: "#como", label: "Como trabalhamos" },
  { href: "#equipe", label: "Equipe" },
];

/** O final do título da abertura, que troca sozinho. */
export const heroWords = ["a logística", "o estoque", "as compras", "a auditoria", "o financeiro", "a operação inteira"];

export type Sector = { id: string; name: string; card: string; motto: string; photo: string; cycle?: string };

/** Setores: cards do carrossel e abas. Frases são capacidades, não casos de clientes. */
export const sectors: Sector[] = [
  { id: "distribuicao", name: "Distribuição", card: "Agentes que ligam pedido, estoque e nota.", motto: "Pedido, estoque e margem", photo: "distribuicao", cycle: "pedido" },
  { id: "brokers", name: "Brokers", card: "Agentes que comparam cotações e montam a proposta.", motto: "Cotação, velocidade e confiança", photo: "combustivel", cycle: "cotacao" },
  { id: "industria", name: "Indústria", card: "Agentes que acompanham ordens de serviço e manutenção.", motto: "Ordem, custo e manutenção", photo: "metalurgia", cycle: "servico" },
  { id: "aviacao", name: "Aviação executiva", card: "Agentes que cotam, preparam e faturam cada voo.", motto: "Segurança, prazo e rastreabilidade", photo: "aviacao", cycle: "voo" },
];

export const areas = ["Financeiro", "Auditoria", "Compras", "Estoque", "Operação", "Comercial", "Marketing", "Sistemas", "Gestão"];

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
  {
    id: "pedido",
    label: "Pedido de distribuição",
    steps: [
      { name: "Pedido", agent: "O agente lê o pedido que chegou por e‑mail, WhatsApp ou portal e confere preço e estoque.", human: "O comercial confirma as condições especiais." },
      { name: "Separação", agent: "O agente reserva o estoque e gera a lista de separação por corredor.", human: "O armazém confirma o que foi separado." },
      { name: "Expedição", agent: "O agente agenda a doca e a transportadora e avisa o cliente do prazo.", human: "A logística libera a carga." },
      { name: "Faturamento", agent: "O agente prepara a nota a partir do pedido separado.", human: "O financeiro confere e emite." },
      { name: "Entrega", agent: "O agente acompanha a entrega e registra o comprovante.", human: "O motorista envia o comprovante." },
      { name: "Cobrança", agent: "O agente concilia o pagamento e lembra os clientes em atraso.", human: "O financeiro negocia as exceções." },
      { name: "Painel", agent: "O agente reúne margem, prazo e pendências por cliente.", human: "A diretoria acompanha em um só lugar." },
    ],
  },
  {
    id: "cotacao",
    label: "Cotação de um broker",
    steps: [
      { name: "Pedido", agent: "O agente lê o pedido do cliente e identifica produto, volume e prazo.", human: "O broker confirma o escopo." },
      { name: "Cotação", agent: "O agente pede preço a vários fornecedores ao mesmo tempo.", human: "O broker escolhe quem cotar." },
      { name: "Comparação", agent: "O agente coloca preço, prazo e condições lado a lado.", human: "O broker decide a melhor opção." },
      { name: "Proposta", agent: "O agente monta a proposta com a margem combinada.", human: "O broker aprova o preço final." },
      { name: "Fechamento", agent: "O agente prepara o contrato e os documentos do pedido.", human: "O cliente assina." },
      { name: "Acompanhamento", agent: "O agente acompanha a entrega e avisa qualquer atraso.", human: "O broker trata as exceções." },
      { name: "Painel", agent: "O agente reúne volume, margem e pendências por cliente.", human: "A diretoria acompanha em um só lugar." },
    ],
  },
];

/** Catálogo de módulos do brand book. A ordem é a das correntes de luz, de cima para baixo. */
export const modules = [
  { id: "financeiro", name: "Financeiro e fiscal", does: "Emite notas a partir do evento da operação, concilia recebimentos e cobra atrasos." },
  { id: "compras", name: "Compras e cotações", does: "Pede cotação a fornecedores, compara preço e prazo e monta o pedido para aprovação." },
  { id: "estoque", name: "Estoque e ferramentas", does: "Registra entradas e saídas, controla calibração e avisa o ponto de reposição." },
  { id: "documentacao", name: "Documentação e auditoria", does: "Arquiva e lê documentos, avisa vencimentos com antecedência e monta dossiês de auditoria." },
  { id: "operacao", name: "Operação e agenda", does: "Programa equipe, recursos e turnos e consolida os relatórios de campo." },
  { id: "comercial", name: "Comercial", does: "Responde pedidos de orçamento, qualifica clientes e agenda." },
  { id: "marketing", name: "Marketing", does: "Rascunha conteúdos a partir da operação, organiza os contatos que chegam e monta o relatório das campanhas." },
  { id: "sistemas", name: "Sistemas e integrações", does: "Liga ERP, emissor de notas, e‑mail, WhatsApp e planilhas, e avisa quando algo para de sincronizar." },
  { id: "painel", name: "Painel de gestão", does: "Reúne os números de todas as áreas em uma visão semanal para a diretoria." },
];

export const phases = [
  { name: "Diagnóstico", time: "2 a 4 semanas", does: "Entrevista com cada área, mapa de processos e as oportunidades em ordem, por horas e reais.", terms: "Valor fixo, abatido se você contratar a construção." },
  { name: "Construção", time: "Ciclos de 2 semanas", does: "Um módulo por vez em produção, ligado ao ERP, ao emissor de notas, ao e‑mail, ao WhatsApp e às planilhas.", terms: "Pago por marco entregue." },
  { name: "Toruz Ops", time: "Todo mês", does: "Monitoramento, correções, novos agentes e um relatório mensal das horas devolvidas à equipe.", terms: "Mensalidade fixa por escopo." },
];



export type Case = { name: string; text: string; photo: string };

/** Cards do carrossel: perfis de cliente, com as mesmas cenas do vídeo da abertura. Capacidades, não casos reais. */
export const cases: Case[] = [
  { name: "Logística", text: "Agentes que acompanham cada entrega, do pedido à nota.", photo: "logistica" },
  { name: "Distribuição", text: "Agentes que ligam pedido, estoque e nota.", photo: "distribuicao" },
  { name: "Terminais de combustível", text: "Agentes que conferem os tanques e programam os carregamentos.", photo: "tanques" },
  { name: "Manutenção", text: "Agentes que acompanham ordens de serviço e inspeções.", photo: "industria" },
  { name: "Metalurgia", text: "Agentes que transformam pedidos em ordens de produção.", photo: "metalurgia" },
  { name: "Brokers", text: "Agentes que comparam cotações e montam a proposta.", photo: "combustivel" },
  { name: "Aviação executiva", text: "Agentes que cotam, preparam e faturam cada voo.", photo: "aviacao" },
  { name: "Centros de distribuição", text: "Agentes que agendam docas e conferem cada carga.", photo: "doca" },
];

/** O que as etiquetas da faixa do produto digitam: tarefas curtas de agentes, tiradas dos módulos. */
export const agentTasks = [
  "Nota fiscal emitida",
  "Contrato arquivado com prazos",
  "Cotação enviada a fornecedores",
  "Reposição de estoque sugerida",
  "Escala da semana proposta",
  "Orçamento respondido",
  "Post da semana rascunhado",
  "ERP e planilhas sincronizados",
  "Recebimentos conciliados",
  "Dossiê de auditoria montado",
  "Contatos do site organizados",
  "Painel semanal atualizado",
]

export type ServiceTask = { text: string; approval?: string };
export type Service = { name: string; lead: string; tools: string[]; tasks: ServiceTask[] };

/**
 * O que os agentes fazem, área por área. Exemplos de tarefas, sem números, clientes ou resultados.
 * Em cada área, uma tarefa para e espera uma pessoa aprovar.
 */
export const services: Service[] = [
  { name: "Financeiro e fiscal", lead: "Notas, cobranças e conciliação sem ninguém digitar duas vezes, do pedido entregue ao dinheiro no caixa.", tools: ["ERP", "Extrato bancário", "Emissor de notas"], tasks: [
    { text: "Nota fiscal emitida a partir do pedido entregue." },
    { text: "Recebimentos do dia conciliados com o extrato." },
    { text: "Clientes com boleto vencido avisados." },
    { text: "Pagamento ao fornecedor pronto.", approval: "Aguarda o financeiro" },
  ] },
  { name: "Documentação e auditoria", lead: "Cada documento lido, arquivado e lembrado antes de vencer. Quando a auditoria chega, o dossiê já está pronto.", tools: ["Contratos", "Certidões", "Trilha de aprovações"], tasks: [
    { text: "Contrato novo lido e arquivado com os prazos marcados." },
    { text: "Certidão perto do vencimento: renovação pedida." },
    { text: "Registro de quem aprovou o quê, em cada etapa." },
    { text: "Dossiê de auditoria montado com notas, contratos e aprovações.", approval: "Aguarda o responsável pela auditoria" },
  ] },
  { name: "Compras", lead: "Da necessidade ao pedido, com as opções lado a lado. A decisão continua com quem compra.", tools: ["Fornecedores", "E-mail", "Pedidos de compra"], tasks: [
    { text: "Pedido de cotação enviado aos fornecedores." },
    { text: "Propostas comparadas por preço e prazo." },
    { text: "Pedido de compra montado com a melhor opção.", approval: "Aguarda suprimentos" },
  ] },
  { name: "Estoque", lead: "O que entra, o que sai e o que está acabando, sempre em dia. A reposição é sugerida antes de faltar.", tools: ["Inventário", "Planilhas", "ERP"], tasks: [
    { text: "Entradas e saídas do dia registradas." },
    { text: "Item abaixo do mínimo: reposição sugerida." },
    { text: "Calibração de ferramenta agendada antes de vencer." },
    { text: "Inventário do mês com divergências apontadas.", approval: "Aguarda o almoxarifado conferir" },
  ] },
  { name: "Operação", lead: "Equipe, recursos e prazos no mesmo lugar. Quando algo atrasa, a agenda se ajusta e todos ficam sabendo.", tools: ["Agenda", "Relatórios de campo", "WhatsApp"], tasks: [
    { text: "Escala da semana proposta com equipe e recursos." },
    { text: "Relatórios de campo lidos e consolidados." },
    { text: "Agenda ajustada depois de um atraso.", approval: "Aguarda a coordenação" },
  ] },
  { name: "Comercial", lead: "Nenhum pedido de orçamento esperando resposta. O agente responde, qualifica e monta a proposta.", tools: ["WhatsApp", "CRM", "Tabela de preços"], tasks: [
    { text: "Pedido de orçamento respondido pelo WhatsApp." },
    { text: "Cliente qualificado e reunião agendada." },
    { text: "Proposta montada com os valores do contrato.", approval: "Aguarda o comercial aprovar o preço" },
  ] },
  { name: "Marketing", lead: "O que acontece na operação vira conteúdo e contato. Os rascunhos chegam prontos para a equipe revisar.", tools: ["Redes sociais", "Site", "Contatos"], tasks: [
    { text: "Posts da semana rascunhados a partir das novidades." },
    { text: "Contatos do site organizados por interesse." },
    { text: "Relatório das campanhas da semana montado." },
    { text: "Campanha pronta para publicar.", approval: "Aguarda o marketing" },
  ] },
  { name: "Sistemas e integrações", lead: "ERP, notas, e‑mail, WhatsApp e planilhas falando entre si. Se algo para de sincronizar, alguém é avisado na hora.", tools: ["ERP", "Chamados", "API"], tasks: [
    { text: "ERP, emissor de notas e planilhas sincronizados." },
    { text: "Falha de sincronização detectada e equipe avisada." },
    { text: "Novo agente ligado ao sistema de chamados.", approval: "Aguarda o responsável de TI" },
  ] },
  { name: "Gestão", lead: "Os números de todas as áreas numa visão só, com as pendências de cada responsável.", tools: ["Painel", "Relatórios", "Calendário"], tasks: [
    { text: "Painel semanal atualizado com todas as áreas." },
    { text: "Pendências da semana listadas por responsável." },
    { text: "Resumo pronto para a reunião de diretoria.", approval: "Aguarda a diretoria" },
  ] },
];
