import { Contact } from "@/components/Contact";
import { Cursor } from "@/components/Cursor";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PlatformStack } from "@/components/PlatformStack";
import { Reveal } from "@/components/Reveal";
import { Rules } from "@/components/Rules";
import { SceneInView } from "@/components/SceneInView";
import { SmoothScroll } from "@/components/SmoothScroll";
import { modules, type ServiceTask } from "@/lib/content";
import { pageMeta } from "@/lib/pageMeta";
import { Wordmark } from "@/components/Wordmark";

export const metadata = pageMeta(
  "Plataforma | Toruz AI",
  "Uma camada de agentes sobre os sistemas que a sua empresa já usa: nove módulos, do financeiro ao painel de gestão, com regras, aprovações e registro de tudo.",
  "/plataforma",
);

/** Um serviço concluído passando de agente em agente. Exemplo ilustrativo. */
const handoff: ServiceTask[] = [
  { text: "Operação: serviço concluído, relatório lido." },
  { text: "Estoque: baixa das peças usadas." },
  { text: "Compras: reposição cotada com fornecedores." },
  { text: "Financeiro: nota pronta com os valores combinados.", approval: "Aguarda o financeiro" },
];

const together: [string, string][] = [
  ["Um evento, várias áreas", "Um serviço concluído dá baixa no estoque, prepara a nota e atualiza o painel. Ninguém precisa avisar a próxima área."],
  ["O mesmo registro para todos", "O que cada agente fez, quando e quem aprovou ficam no mesmo histórico, da operação ao financeiro."],
  ["Cresce sem recomeçar", "Você começa por um módulo. Os próximos já entram ligados ao que está funcionando."],
];

/** A plataforma, na ordem da página "AI OS" da Wonderful: seda escura, camadas, módulos, como se ligam, regras e contato. */
export default function PlatformPage() {
  return (
    <>
      <a className="skip" href="#diagnostico">Ir para o contato</a>
      <Header current="#plataforma" />
      <Reveal />
      <SmoothScroll />
      <Cursor />

      <main>
        <section className="pf-hero" data-dark aria-labelledby="pf-titulo">
          <div className="silk" aria-hidden="true">
            <img src="/fotos/escuro.webp" alt="" fetchPriority="high" />
            <img src="/fotos/seda.webp" alt="" className="top" />
          </div>
          <div className="w-wrap pf-copy">
            <p className="band-brand"><Wordmark /></p>
            <h1 id="pf-titulo">Uma camada de agentes sobre os sistemas que você já tem.</h1>
            <p>Você não troca de ERP nem muda de canal. Os agentes trabalham por cima do que já existe, área por área.</p>
          </div>
        </section>

        <section className="pf-layers" data-dark aria-labelledby="camadas-titulo">
          <div className="w-wrap">
            <h2 id="camadas-titulo" data-reveal>Como a plataforma se encaixa.</h2>
            <PlatformStack />
          </div>
        </section>

        <div className="white">
          <section className="w-sec" aria-labelledby="modulos-titulo">
            <div className="w-wrap">
              <div className="pf-mods-head" data-reveal>
                <h2 id="modulos-titulo">Nove módulos. Comece por um.</h2>
                <p>Cada um funciona sozinho e fica mais útil quando o próximo entra em produção.</p>
              </div>
              <div className="pf-mods">
                <span className="flow-sky" aria-hidden="true" />
                <span className="flow-grain" aria-hidden="true" />
                <ul>
                  {modules.map((m) => (
                    <li key={m.id} id={m.id}>
                      <h3>{m.name}</h3>
                      <p>{m.does}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="sx-why" aria-labelledby="juntos-titulo">
            <div className="w-wrap">
              <h2 id="juntos-titulo" className="sx-why-title" data-reveal>Um agente passa para o outro.</h2>
              <p className="sx-why-text" data-reveal>O trabalho não para na porta de cada área. Quando um agente termina, o próximo já sabe o que fazer.</p>
              <div className="sx-why-grid">
                <SceneInView name="Serviço concluído" tools={["Relatório", "ERP", "Painel"]} tasks={handoff} hue="#8b62d6" />
                <ul>
                  {together.map(([t, d]) => (
                    <li key={t} data-reveal>
                      <h3>{t}</h3>
                      <p>{d}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <Rules />
          <Contact />
        </div>
      </main>

      <Footer />
    </>
  );
}
