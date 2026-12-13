import { Approval } from "@/components/Approval";
import { ContactForm } from "@/components/ContactForm";
import { Cycle } from "@/components/Cycle";
import { Lockup } from "@/components/Lockup";
import { TorusCanvas } from "@/components/TorusCanvas";
import { modules, nav } from "@/lib/content";

export default function Home() {
  return (
    <>
      <a className="skip" href="#conteudo">Ir para o conteúdo</a>
      <TorusCanvas />

      <header className="top">
        <div className="wrap">
          <a href="#inicio" aria-label="Toruz AI, início"><Lockup /></a>
          <nav aria-label="Principal">
            {nav.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
          </nav>
          <a className="button small" href="#diagnostico">Agendar diagnóstico</a>
        </div>
      </header>

      <main id="conteudo">
        <section id="inicio" className="hero">
          <div className="wrap">
            <div className="hero-torus" data-torus="hero">
              <img className="torus-static" src="/brand/simbolo-luminoso.webp" alt="" loading="lazy" />
            </div>
            <div className="hero-text">
              <h1>Sua operação é física. O trabalho em volta dela não precisa ser manual.</h1>
              <p>
                A Toruz AI conecta financeiro, compras, estoque, documentos e operação com agentes de IA que
                executam, registram e pedem aprovação.
              </p>
              <div className="actions">
                <a className="button" href="#diagnostico">Agendar diagnóstico</a>
                <a className="button ghost" href="#ciclo">Ver o ciclo completo</a>
              </div>
            </div>
          </div>
        </section>

        <section className="problem">
          <div className="wrap">
            <h2>Cada avião, peça ou entrega deixa para trás uma pilha de notas, cotações e planilhas.</h2>
            <p>
              A mesma informação é digitada de novo em cada área, a resposta é cobrada por WhatsApp e o vencimento
              depende de alguém lembrar. A Toruz põe uma só camada de agentes sobre os sistemas que você já usa,
              sem trocar o ERP.
            </p>
          </div>
        </section>

        <Cycle />

        <section id="modulos" className="modules">
          <div className="wrap">
            <h2>Um sistema para a empresa inteira, no lugar de automações soltas.</h2>
            <p className="lead">
              Cada sistema é montado com os módulos que a sua operação precisa, todos ligados à mesma base de dados.
            </p>
            <table>
              <thead>
                <tr>
                  <th scope="col">Área</th>
                  <th scope="col">Como costuma ser hoje</th>
                  <th scope="col">Com a Toruz</th>
                </tr>
              </thead>
              <tbody>
                {modules.map((m) => (
                  <tr key={m.area}>
                    <th scope="row">{m.area}</th>
                    <td data-label="Hoje">{m.today}</td>
                    <td data-label="Com a Toruz">{m.system}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="controle" className="control">
          <div className="wrap">
            <div className="control-text">
              <h2>O agente executa. Uma pessoa aprova.</h2>
              <p>
                Cada agente tem um dono humano, um registro de tudo o que fez e um ponto de aprovação. Você decide
                o que ele faz sozinho e o que precisa passar por alguém.
              </p>
            </div>
            <Approval />
          </div>
        </section>

        <section id="etapas" className="phases">
          <div className="wrap">
            <h2>Você sabe o retorno antes de construir.</h2>
            <ol>
              <li>
                <span className="time">2 a 4 semanas</span>
                <h3>Diagnóstico</h3>
                <p>Entrevistamos cada área, mapeamos processos e sistemas e entregamos as oportunidades em ordem, por horas e reais.</p>
                <p className="terms">Valor fixo, abatido se você contratar a construção.</p>
              </li>
              <li>
                <span className="time">Ciclos de 2 semanas</span>
                <h3>Construção do sistema</h3>
                <p>Um módulo por vez entra em produção, integrado ao ERP, ao emissor de notas, ao e‑mail, ao WhatsApp e às planilhas. A equipe é treinada no caminho.</p>
                <p className="terms">Pago por marco entregue.</p>
              </li>
              <li>
                <span className="time">Todo mês</span>
                <h3>Toruz Ops</h3>
                <p>Monitoramos, corrigimos e criamos novos agentes. Você recebe um relatório mensal das horas devolvidas à equipe.</p>
                <p className="terms">Mensalidade fixa por escopo.</p>
              </li>
            </ol>
          </div>
        </section>

        <section id="diagnostico" className="close">
          <div className="wrap">
            <div className="close-torus" data-torus="close">
              <img className="torus-static" src="/brand/simbolo-luminoso.webp" alt="" loading="lazy" />
            </div>
            <div className="close-text">
              <h2>Comece pelo diagnóstico da sua operação.</h2>
              <p>Conte onde a sua equipe perde mais tempo. A primeira conversa define o que vale a pena mapear.</p>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <Lockup />
          <p lang="en"><em>Intelligence comes full circle.</em></p>
          <p>© 2026 Toruz AI</p>
        </div>
      </footer>
    </>
  );
}
