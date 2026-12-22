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
];

export const hasPage = (id: string) => sectorPages.some((p) => p.id === id);
