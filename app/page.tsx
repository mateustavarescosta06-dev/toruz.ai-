import type { CSSProperties } from "react";
import { Approval } from "@/components/Approval";
import { ContactForm } from "@/components/ContactForm";
import { CycleSteps } from "@/components/CycleSteps";
import { Lit } from "@/components/Lit";
import { Lockup } from "@/components/Lockup";
import { ModuleTags } from "@/components/ModuleTags";
import { Stage } from "@/components/Stage";
import { areas, nav, phases } from "@/lib/content";
import { BEAT, CYCLE_END, MODULES_END, TOTAL } from "@/lib/scene/script";

/** Janela em que um texto aparece: começa a entrar, entrou, começa a sair, saiu. Em telas roladas. */
const show = (...at: [number, number, number, number]) => ({ "data-show": at.map((n) => n.toFixed(3)).join(" ") });
const mark = (at: number) => ({ "--at": at }) as CSSProperties;

export default function Home() {
  const phase = (BEAT.phases[1] - BEAT.phases[0]) / phases.length;

  return (
    <>
      <a className="skip" href="#diagnostico">Ir para o contato</a>
      <Stage />

      <header className="top">
        <div className="wrap">
          <a href="#inicio" aria-label="Toruz AI, início"><Lockup /></a>
          <nav aria-label="Principal">
            {nav.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
          </nav>
          <a className="pill small" href="#diagnostico">Agendar diagnóstico</a>
        </div>
      </header>

      <main>
        <div className="track" data-track style={{ "--total": TOTAL } as CSSProperties}>
          <span id="inicio" className="mark" style={mark(0)} />
          <span id="ciclo" className="mark" style={mark(BEAT.cycle + 0.02)} />
          <span id="controle" className="mark" style={mark(BEAT.gate[0] + 0.15)} />
          <span id="modulos" className="mark" style={mark(BEAT.modules + 0.1)} />
          <span id="etapas" className="mark" style={mark(BEAT.phases[0] + 0.1)} />

          <div className="stage">
            <section className="act hero first" {...show(-2, -1, 0.12, BEAT.heroOut)}>
              <div className="wrap hero-row">
                <h1>IA aplicada para operações físicas</h1>
                <div className="hero-side">
                  <p>A Toruz AI desenha, constrói e opera sistemas de agentes que ligam todas as áreas da sua empresa em um só ciclo.</p>
                  <div className="actions">
                    <a className="pill" href="#diagnostico">Agendar diagnóstico</a>
                    <a className="pill ghost" href="#ciclo">Ver o ciclo</a>
                  </div>
                </div>
              </div>
              <ul className="wrap areas" aria-label="Áreas que a Toruz conecta">
                {areas.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </section>

            <section className="act say" {...show(0.7, 0.84, BEAT.people[1] - 0.06, BEAT.people[1] + 0.14)}>
              <p className="statement wrap">
                <Lit at={[0.76, 1.06]}>Empresas físicas movem coisas reais:</Lit>{" "}
                <br />
                <Lit at={[BEAT.jet[0] - 0.06, BEAT.jet[0]]}>aviões,</Lit>{" "}
                <Lit at={[BEAT.fan[0] - 0.06, BEAT.fan[0]]}>peças,</Lit>{" "}
                <Lit at={[BEAT.drop[0] - 0.06, BEAT.drop[0]]}>combustível,</Lit>{" "}
                <Lit at={[BEAT.people[0] - 0.06, BEAT.people[0]]}>pessoas.</Lit>
              </p>
            </section>

            <section className="act say" {...show(BEAT.papers[0] - 0.26, BEAT.papers[0] - 0.08, BEAT.papers[1] - 0.1, BEAT.papers[1] + 0.12)}>
              <p className="statement wrap">
                <Lit at={[BEAT.papers[0] - 0.12, BEAT.papers[0] + 0.56]}>Por trás de cada movimento existe uma pilha de notas, cotações, documentos e planilhas.</Lit>
              </p>
            </section>

            <section className="act say" {...show(BEAT.close[0] - 0.22, BEAT.close[0], BEAT.close[1] - 0.06, BEAT.close[1] + 0.14)}>
              <div className="wrap closing">
                <h2 className="statement">A Toruz AI fecha esse ciclo.</h2>
                <p>
                  <Lit at={[BEAT.close[0] + 0.12, BEAT.close[0] + 0.66]}>Ligamos cada área da operação a uma camada de agentes que lê, decide e executa, e devolve tudo como informação para a próxima decisão.</Lit>
                </p>
              </div>
            </section>

            <section className="act cycle" aria-label="O ciclo, etapa por etapa" {...show(BEAT.cycle - 0.34, BEAT.cycle - 0.12, CYCLE_END - 0.14, CYCLE_END + 0.02)}>
              <CycleSteps />
            </section>

            <section className="act hole" {...show(BEAT.ring[0] - 0.22, BEAT.ring[0] - 0.02, BEAT.ring[0] + 0.32, BEAT.ring[0] + 0.44)}>
              <p className="core">O torus é um círculo que gira em torno de um eixo. Tudo o que sai do centro percorre a forma e volta a ele.</p>
            </section>
            <section className="act hole" {...show(BEAT.ring[0] + 0.44, BEAT.ring[0] + 0.58, BEAT.ring[1] + 0.06, BEAT.ring[1] + 0.26)}>
              <p className="statement core wide">Menos retrabalho. Nenhum prazo perdido. Uma empresa que funciona como um sistema.</p>
            </section>

            <section className="act control" {...show(BEAT.gate[0] - 0.24, BEAT.gate[0], BEAT.gate[1], BEAT.gate[1] + 0.22)}>
              <div className="wrap control-row">
                <div>
                  <h2>O agente executa. Uma pessoa aprova.</h2>
                  <p className="lead">Cada agente tem um dono humano, um registro de tudo o que fez e um ponto de aprovação.</p>
                </div>
                <Approval />
              </div>
            </section>

            <section className="act modules" {...show(BEAT.modules - 0.28, BEAT.modules - 0.06, MODULES_END + 0.06, MODULES_END + 0.26)}>
              <h2 className="wrap">Um sistema só para a empresa inteira, não automações soltas</h2>
              <ModuleTags />
            </section>

            <section className="act phases" {...show(BEAT.phases[0] - 0.28, BEAT.phases[0] - 0.06, BEAT.phases[1] + 0.04, BEAT.phases[1] + 0.28)}>
              <div className="wrap">
                <h2>Você sabe o retorno antes de construir</h2>
                <ol>
                  {phases.map((p, i) => (
                    <li key={p.name} data-lit={(BEAT.phases[0] - 0.02 + i * phase * 0.92).toFixed(3)} data-focus={`${i ? (BEAT.phases[0] + i * phase * 0.96).toFixed(3) : 0} ${i === phases.length - 1 ? 99 : (BEAT.phases[0] + (i + 1) * phase * 0.96).toFixed(3)}`}>
                      <h3>{p.name}</h3>
                      <p className="time">{p.time}</p>
                      <p>{p.does}</p>
                      <p className="terms">{p.terms}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            <section className="act say last" {...show(BEAT.end - 0.3, BEAT.end - 0.02, TOTAL + 0.35, TOTAL + 0.75)}>
              <p className="statement wrap tagline" lang="en">Intelligence comes full circle.</p>
            </section>
          </div>
        </div>

        <section id="diagnostico" className="contact-act">
          <div className="wrap">
            <div>
              <h2>Comece pelo diagnóstico da sua operação</h2>
              <p className="lead">Conte onde a sua equipe perde mais tempo. A primeira conversa define o que vale a pena mapear.</p>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <Lockup />
          <nav aria-label="Rodapé">
            {nav.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
          </nav>
          <p>© 2026 Toruz AI</p>
        </div>
      </footer>
    </>
  );
}
