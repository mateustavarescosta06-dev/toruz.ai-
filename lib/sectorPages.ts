import type { ServiceTask } from "./content";

export type SectorPage = {
  /** Mesmo id do setor em content.ts; é também o endereço: /setores/<id>. */
  id: string;
  /** Ponto da foto da abertura que não pode ser cortado no celular (object-position). */
  focus?: string;
  /** Frase da abertura, ao lado do fio vertical. */
  intro: string;
  /** Resumo para o Google e para o compartilhamento. */
  description: string;
  /** Por onde o trabalho chega e com o que os agentes conversam. */
  systems: string[];
  gainsTitle: string;
  gains: { icon: "margem" | "fluxo" | "aviso"; title: string; text: string }[];
  stepsTitle: string;
  /** Uma foto por etapa do ciclo, na mesma ordem. */
  stepPhotos: string[];
  whyTitle: string;
  whyText: string;
  why: { title: string; text: string }[];
  /** A cena do agente trabalhando. Exemplo ilustrativo, sem clientes nem números. */
  scene: { agent: string; tools: string[]; tasks: ServiceTask[] };
};

/** Páginas de setor. Os textos descrevem o que os agentes fazem, sem casos de clientes nem resultados. */
export const sectorPages: SectorPage[] = [
  {
    id: "distribuicao",
    intro: "Do pedido que chega no WhatsApp até a cobrança, com agentes em cada etapa e a sua equipe no controle.",
    description: "Agentes de IA para distribuidores: leitura de pedidos, separação, expedição, nota, entrega e cobrança no mesmo fluxo, com aprovação da sua equipe.",
    systems: ["ERP", "Emissor de notas", "WhatsApp", "E‑mail", "Planilhas"],
    gainsTitle: "O que muda na sua distribuição.",
    gains: [
      { icon: "fluxo", title: "Pedido digitado uma vez só", text: "Ele chega por e‑mail, WhatsApp ou portal, entra no sistema e segue até a nota sem ninguém redigitar." },
      { icon: "margem", title: "Margem conferida no pedido", text: "O agente compara preço e condição com o combinado. O que foge da regra para e espera o comercial." },
      { icon: "aviso", title: "Cliente avisado antes de ligar", text: "Prazo, saída e atraso são informados assim que mudam, pelo canal que o cliente já usa." },
    ],
    stepsTitle: "Cada etapa do pedido, ligada à próxima.",
    stepPhotos: ["equipe", "distribuicao", "doca", "equipe", "logistica", "equipe", "equipe"],
    whyTitle: "Por que a Toruz.",
    whyText: "Um agente isolado só resolve um pedaço. Ligamos pedido, estoque, nota e cobrança no mesmo fluxo, e uma pessoa da sua equipe aprova o que importa.",
    why: [
      { title: "Nos sistemas que você já usa", text: "Os agentes se ligam ao ERP, ao emissor de notas, ao WhatsApp e às planilhas. Você não troca de sistema para começar." },
      { title: "Preço e pagamento passam por gente", text: "Condição especial, compra e cobrança fora do padrão esperam uma pessoa aprovar, e a decisão fica registrada." },
      { title: "Um módulo por vez", text: "Começamos pela etapa que mais pesa hoje e colocamos um módulo por vez em produção." },
    ],
    scene: {
      agent: "Pedidos",
      tools: ["WhatsApp", "ERP", "Estoque"],
      tasks: [
        { text: "Pedido lido no WhatsApp e lançado no ERP." },
        { text: "Estoque reservado para a separação." },
        { text: "Doca e transportadora agendadas." },
        { text: "Desconto acima da regra neste pedido.", approval: "Aguarda o comercial" },
      ],
    },
  },
  {
    id: "industria",
    focus: "100% 50%",
    intro: "Do orçamento ao fechamento da ordem de serviço, com agentes em cada etapa e a sua equipe no controle.",
    description: "Agentes de IA para indústria e manutenção: orçamento, agenda, relatório de campo, nota, estoque e compras na mesma ordem de serviço, com aprovação da sua equipe.",
    systems: ["ERP", "Ordens de serviço", "WhatsApp", "E‑mail", "Planilhas"],
    gainsTitle: "O que muda na sua indústria.",
    gains: [
      { icon: "fluxo", title: "Relatório que já vira nota", text: "O técnico envia o relatório de campo. O agente registra horas e peças e prepara a nota com os valores combinados." },
      { icon: "margem", title: "Custo da ordem à vista", text: "Horas, peças e compras de cada ordem ficam reunidas, para você ver a margem sem esperar o fechamento do mês." },
      { icon: "aviso", title: "Peça em falta vira cotação", text: "No ponto de reposição, o agente avisa, pede preço aos fornecedores e espera suprimentos aprovar a compra." },
    ],
    stepsTitle: "Cada etapa da ordem, ligada à próxima.",
    stepPhotos: ["equipe", "logistica", "metalurgia", "equipe", "distribuicao", "doca", "equipe"],
    whyTitle: "Por que a Toruz.",
    whyText: "A ordem de serviço passa por muitas mãos. Ligamos orçamento, campo, estoque e nota no mesmo fluxo, e uma pessoa da sua equipe aprova o que importa.",
    why: [
      { title: "Nos sistemas que você já usa", text: "Os agentes se ligam ao ERP, ao emissor de notas, ao WhatsApp e às planilhas. Você não troca de sistema para começar." },
      { title: "O campo continua simples", text: "O técnico manda o relatório como já faz hoje. Quem organiza, registra e cobra o que faltou é o agente." },
      { title: "Um módulo por vez", text: "Começamos pela etapa que mais pesa hoje e colocamos um módulo por vez em produção." },
    ],
    scene: {
      agent: "Serviços",
      tools: ["Relatório", "ERP", "Compras"],
      tasks: [
        { text: "Relatório de campo lido e registrado." },
        { text: "Horas e peças lançadas na ordem." },
        { text: "Baixa das peças feita no estoque." },
        { text: "Pedido de reposição montado e cotado.", approval: "Aguarda suprimentos" },
      ],
    },
  },
  {
    id: "brokers",
    intro: "Do pedido do cliente à proposta fechada. Os agentes cotam e comparam, e o broker decide.",
    description: "Agentes de IA para brokers: leitura do pedido, cotação com vários fornecedores, comparação, proposta e acompanhamento, com a decisão sempre nas mãos do broker.",
    systems: ["WhatsApp", "E‑mail", "CRM", "ERP", "Planilhas"],
    gainsTitle: "O que muda para o broker.",
    gains: [
      { icon: "fluxo", title: "Todos os fornecedores de uma vez", text: "O agente lê o pedido, monta a cotação e envia ao mesmo tempo para os fornecedores que você escolher." },
      { icon: "margem", title: "Opções lado a lado", text: "Cada resposta chega de um jeito. O agente organiza preço, prazo e condições numa comparação só." },
      { icon: "aviso", title: "Proposta pronta para revisar", text: "Escolhida a melhor opção, a proposta sai com a margem combinada e espera você aprovar o preço final." },
    ],
    stepsTitle: "Cada etapa da cotação, ligada à próxima.",
    stepPhotos: ["equipe", "doca", "distribuicao", "equipe", "equipe", "logistica", "equipe"],
    whyTitle: "Por que a Toruz.",
    whyText: "Broker vive de relação e de tempo de resposta. Os agentes cuidam da cotação, da comparação e dos papéis, e a conversa com o cliente continua sua.",
    why: [
      { title: "A decisão é sempre do broker", text: "Quem cotar, qual opção seguir e o preço final são escolhas suas. O agente prepara, mostra e espera." },
      { title: "Nos canais que você já usa", text: "O pedido chega pelo WhatsApp ou por e‑mail, e é por lá que a cotação sai. Você não muda de ferramenta para começar." },
      { title: "Um módulo por vez", text: "Começamos pela etapa que mais pesa hoje e colocamos um módulo por vez em produção." },
    ],
    scene: {
      agent: "Cotações",
      tools: ["WhatsApp", "E‑mail", "Planilhas"],
      tasks: [
        { text: "Pedido do cliente lido no WhatsApp." },
        { text: "Cotação enviada aos fornecedores escolhidos." },
        { text: "Respostas organizadas lado a lado." },
        { text: "Proposta montada com a margem combinada.", approval: "Aguarda o broker" },
      ],
    },
  },
  {
    id: "aviacao",
    intro: "Do pedido de voo ao próximo voo, com agentes em cada etapa e a sua equipe liberando cada uma.",
    description: "Agentes de IA para aviação executiva: cotação de voo, preparação, relatório do piloto, faturamento, manutenção e compras no mesmo fluxo, com a liberação sempre na sua equipe.",
    systems: ["ERP", "Agenda de voos", "Emissor de notas", "WhatsApp", "Planilhas"],
    gainsTitle: "O que muda na sua operação aérea.",
    gains: [
      { icon: "fluxo", title: "Cotação com tudo verificado", text: "O agente lê o pedido, verifica aeronave e equipe e monta a proposta. O comercial aprova o preço." },
      { icon: "aviso", title: "Documento lembrado antes de vencer", text: "Os papéis da aeronave e dos pilotos são conferidos em cada preparação, e os vencimentos aparecem com antecedência." },
      { icon: "margem", title: "Custo de cada voo à vista", text: "Custo, receita e pendências de cada voo ficam num só lugar, do combustível ao relatório do piloto." },
    ],
    stepsTitle: "Cada etapa do voo, ligada à próxima.",
    stepPhotos: ["equipe", "combustivel", "aviacao", "equipe", "industria", "distribuicao", "aviacao"],
    whyTitle: "Por que a Toruz.",
    whyText: "Um voo passa por comercial, coordenação, hangar e financeiro. Ligamos essas áreas no mesmo fluxo, e quem libera cada etapa é a sua equipe.",
    why: [
      { title: "Quem libera o voo é gente", text: "A coordenação libera o voo, e o chefe de manutenção confirma as inspeções. O agente prepara e registra, não decide." },
      { title: "Tudo rastreável", text: "O que o agente conferiu, quando conferiu e quem aprovou ficam no histórico de cada voo." },
      { title: "Um módulo por vez", text: "Começamos pela etapa que mais pesa hoje e colocamos um módulo por vez em produção, nos sistemas que você já usa." },
    ],
    scene: {
      agent: "Voos",
      tools: ["Agenda", "Combustível", "Documentos"],
      tasks: [
        { text: "Pedido lido, aeronave e equipe verificadas." },
        { text: "Combustível cotado por aeroporto." },
        { text: "Documentos da aeronave e dos pilotos conferidos." },
        { text: "Voo pronto para liberar.", approval: "Aguarda a coordenação" },
      ],
    },
  },
];

export const hasPage = (id: string) => sectorPages.some((p) => p.id === id);
