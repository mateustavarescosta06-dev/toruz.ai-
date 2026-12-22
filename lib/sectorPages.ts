import type { ServiceTask } from "./content";

export type SectorPage = {
  /** Mesmo id do setor em content.ts; é também o endereço: /setores/<id>. */
  id: string;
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
];

export const hasPage = (id: string) => sectorPages.some((p) => p.id === id);
