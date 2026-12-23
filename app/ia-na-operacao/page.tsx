import { Contact } from "@/components/Contact";
import { Cursor } from "@/components/Cursor";
import { Footer } from "@/components/Footer";
import { FullCircle } from "@/components/FullCircle";
import { Header } from "@/components/Header";
import { OpenRing } from "@/components/OpenRing";
import { Reveal } from "@/components/Reveal";
import { SceneInView } from "@/components/SceneInView";
import { SmoothScroll } from "@/components/SmoothScroll";
import type { ServiceTask } from "@/lib/content";
import { pageMeta } from "@/lib/pageMeta";

export const metadata = pageMeta(
  "IA na operação | Toruz AI",
  "A maioria das empresas já usa inteligência artificial, mas como um chat, fora dos processos. Veja o que falta para a IA trabalhar dentro da operação, todos os dias.",
  "/ia-na-operacao",
);

/** A frase grande que escurece com a rolagem. As marcadas ficam pretas; as outras, cinza. */
const thesis: [string, boolean][] = [
  ["Uma", false], ["boa", false], ["resposta", false], ["no", false], ["chat", false], ["ajuda", false], ["uma", false], ["pessoa.", false],
  ["Um", true], ["processo", true], ["bem", true], ["ligado", true], ["ajuda", true], ["a", true], ["empresa", true], ["inteira,", true], ["todos", true], ["os", true], ["dias.", true],
];

/** MIT Sloan Management Review Brasil, estudo encomendado pela TOTVS, outubro de 2026 (583 participantes). */
const picture: [number, string][] = [
  [80, "das empresas brasileiras já testam ou usam IA"],
  [40, "têm iniciativas espalhadas pelas áreas, sem coordenação"],
  [8, "ligam a IA de forma ampla aos sistemas de gestão"],
  [7, "levaram a IA para a estratégia do negócio"],
];

/** A mesma tarefa feita à mão com um chat ao lado. Exemplo ilustrativo. */
const byHand: [string, boolean][] = [
  ["Abrir o e‑mail e baixar a nota", false],
  ["Colar os dados no chat", false],
  ["Resumir a nota", true],
  ["Conferir com o pedido de compra", false],
  ["Digitar tudo no ERP", false],
  ["Avisar quem aprova", false],
  ["Atualizar a planilha de controle", false],
];

const byAgent: ServiceTask[] = [
  { text: "Nota do fornecedor lida no e‑mail." },
  { text: "Valores conferidos com o pedido de compra." },
  { text: "Lançamento preparado no ERP." },
  { text: "Pagamento pronto para a data combinada.", approval: "Aguarda o financeiro" },
];

const barriers: [string, string, string][] = [
  ["Falta saber o que é possível", "Quem vive a rotina conhece o problema, mas não o que a IA já consegue fazer por ele.", "Entrevistamos cada área e ordenamos as oportunidades por horas e por valor."],
  ["A ferramenta fica fora dos sistemas", "O chat não enxerga o ERP, o estoque nem o e‑mail. Alguém precisa copiar e colar.", "Os agentes entram ligados ao ERP, às notas, ao e‑mail e ao WhatsApp."],
  ["Cada área segue o seu caminho", "Iniciativas soltas não se somam, e o que uma pessoa aprende não chega às outras.", "Uma camada única para a empresa, com um dono e um registro para cada agente."],
  ["O projeto termina na entrega", "A rotina muda, a automação deixa de servir e ninguém responde por ela.", "Seguimos na operação: monitoramos, corrigimos e criamos novos agentes."],
  ["O resultado não é medido", "No Brasil, 88% das empresas não acompanham o retorno financeiro da IA.", "Todo mês, um relatório com as horas devolvidas à equipe."],
];

const questions: [string, string][] = [
  ["Com que frequência acontece?", "Uma tarefa de dez minutos, feita trinta vezes por dia, pesa mais que um relatório mensal."],
  ["Quantas pessoas passam por ela?", "Cada passagem de mão é uma espera, uma mensagem e uma chance de perder a informação."],
  ["Onde costuma dar errado?", "O erro que se repete mostra a regra que falta. É por ela que o agente começa."],
];

export default function OperationPage() {
  return (
    <>
      <a className="skip" href="#diagnostico">Ir para o contato</a>
      <Header current="#ia-na-operacao" />
      <Reveal />
      <SmoothScroll />
      <Cursor />

      <main>
        <section className="op-hero" data-dark aria-labelledby="op-titulo">
          <img className="op-silk" src="/fotos/escuro.webp" alt="" fetchPriority="high" />
          <OpenRing />
          <div className="w-wrap op-copy">
            <h1 id="op-titulo"><span>Sua equipe </span><span>já usa IA. </span><span>A operação, </span><span>ainda não.</span></h1>
            <p>Cada pessoa usa um chat do seu jeito, e o processo continua igual. A Toruz leva a IA para dentro da rotina, ligada aos sistemas e sob o controle da equipe.</p>
          </div>
        </section>

        <div className="white">
          <section className="w-sec thesis" aria-label="A ideia central">
            <p className="w-wrap" data-words>
              {thesis.map(([w, key], k) => <span key={k} data-key={key || undefined}>{w} </span>)}
            </p>
          </section>

          <section className="op-data" aria-labelledby="dados-titulo">
            <div className="w-wrap">
              <h2 id="dados-titulo" data-reveal>A IA chegou às empresas. Aos processos, quase nunca.</h2>
              <ul className="op-bars">
                {picture.map(([n, text]) => (
                  <li key={n} data-reveal>
                    <strong>{n}<i>%</i></strong>
                    <p>{text}</p>
                    <span className="op-bar" aria-hidden="true"><i style={{ width: `${n}%` }} /></span>
                  </li>
                ))}
              </ul>
              <p className="op-aside" data-reveal>E 86% dos empregados que usam IA no trabalho recorrem a ferramentas que a empresa não forneceu, como contas pessoais em chats.</p>
              <p className="op-source">
                Fontes: <a href="https://forbes.com.br/forbes-tech/2026/10/ia-chega-a-80-das-empresas-brasileiras-mas-so-7-usa-no-centro-do-negocio/" target="_blank" rel="noopener">MIT Sloan Management Review Brasil, estudo encomendado pela TOTVS, outubro de 2026</a>; <a href="https://exame.com/negocios/funcionarios-adotam-ia-por-conta-propria-e-desafiam-empresas-a-acompanhar-tecnologia/" target="_blank" rel="noopener">“IA na Vida Real”, Talk e inovabra, dezembro de 2026</a>.
              </p>
            </div>
          </section>

          <section className="w-sec op-two" aria-labelledby="dois-titulo">
            <div className="w-wrap">
              <div className="pf-mods-head" data-reveal>
                <h2 id="dois-titulo">A mesma tarefa, de dois jeitos.</h2>
                <p>Uma nota de fornecedor chega por e‑mail. Exemplo ilustrativo.</p>
              </div>
              <div className="op-pair">
                <div className="op-hand" data-reveal>
                  <h3>IA como chat</h3>
                  <ol>
                    {byHand.map(([t, ai]) => <li key={t} data-ai={ai || undefined}><span>{t}</span><small>{ai ? "IA" : "pessoa"}</small></li>)}
                  </ol>
                  <p>A IA ajudou em um passo. Os outros seis continuaram com a pessoa.</p>
                </div>
                <div className="op-agent" data-reveal>
                  <h3>IA na operação</h3>
                  <SceneInView name="Contas a pagar" tools={["E-mail", "ERP", "Banco"]} tasks={byAgent} hue="#3a86d8" />
                  <p>O agente fez o preparo. A pessoa ficou com a decisão.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="op-why" aria-labelledby="porque-titulo">
            <div className="w-wrap">
              <h2 id="porque-titulo" data-reveal>Por que a IA não sai do chat.</h2>
              <div className="op-cols" aria-hidden="true"><span>O que trava</span><span>Como a Toruz resolve</span></div>
              <ul>
                {barriers.map(([t, d, how]) => (
                  <li key={t} data-reveal>
                    <h3>{t}</h3>
                    <p>{d}</p>
                    <p className="op-how">{how}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="w-sec op-start" aria-labelledby="comeco-titulo">
            <div className="w-wrap">
              <div className="pf-mods-head" data-reveal>
                <h2 id="comeco-titulo">Comece pelo trabalho repetido.</h2>
                <p>O que mais devolve tempo costuma ser o menos chamativo: passar dados de um sistema para outro, conferir documentos, cobrar respostas. Três perguntas mostram por onde começar.</p>
              </div>
              <ul className="op-ask">
                {questions.map(([t, d]) => <li key={t} data-reveal><h3>{t}</h3><p>{d}</p></li>)}
              </ul>
              <a className="chip-btn" href="/#calculadora">Calcular o custo do trabalho repetido</a>
            </div>
          </section>
        </div>

        <FullCircle />
        <Contact />
      </main>

      <Footer />
    </>
  );
}
