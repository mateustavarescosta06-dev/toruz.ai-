import { AgentFeed } from "@/components/AgentFeed";
import { AgentTags } from "@/components/AgentTags";
import { Carousel } from "@/components/Carousel";
import { Cursor } from "@/components/Cursor";
import { ContactForm } from "@/components/ContactForm";
import { Header } from "@/components/Header";
import { Lockup } from "@/components/Lockup";
import { Opening } from "@/components/Opening";
import { Reveal } from "@/components/Reveal";
import { Rotator } from "@/components/Rotator";
import { Sectors } from "@/components/Sectors";
import { SmoothScroll } from "@/components/SmoothScroll";
import { areas, cases, heroWords, modules, nav, sectors, whatsapp } from "@/lib/content";

/** A frase grande: palavras-chave ficam pretas, o resto cinza, e todas começam apagadas. */
const thesis: [string, boolean][] = [
  ["Construir", false], ["um", false], ["agente", false], ["ficou", false], ["fácil.", false],
  ["Difícil", true], ["é", true], ["colocá-lo", true], ["para", true], ["trabalhar", true],
  ["dentro", false], ["da", false], ["sua", false], ["operação,", false],
  ["com", true], ["segurança,", true], ["todos", true], ["os", true], ["dias.", true],
];

export default function Home() {
  return (
    <>
      <a className="skip" href="#diagnostico">Ir para o contato</a>
      <Header />
      <Reveal />
      <SmoothScroll />
      <Cursor />

      <main>
        <Opening>
          <section className="hero over">
            <div className="wrap hero-row">
              <h1>
                IA aplicada para <Rotator words={heroWords} />
                <span className="sr">{heroWords.join(", ")}</span>
              </h1>
              <div className="hero-side">
                <p>A Toruz AI desenha, constrói e opera sistemas de agentes para empresas que não podem parar.</p>
                <div className="actions">
                  <a className="pill" href="#diagnostico">Agendar diagnóstico</a>
                  <a className="pill ghost" href="#plataforma">Conhecer a plataforma</a>
                </div>
              </div>
            </div>
            <ul className="wrap areas" aria-label="Áreas que a Toruz conecta">
              {areas.map((a) => <li key={a}>{a}</li>)}
            </ul>
          </section>
        </Opening>

        <div className="white">

          <section className="w-sec thesis" aria-label="O que a Toruz resolve">
            <p className="w-wrap" data-words>
              {thesis.map(([w, key], k) => (
                <span key={k} data-key={key || undefined}>{w} </span>
              ))}
            </p>
          </section>

          <section className="w-sec problems" aria-labelledby="problemas">
            <Carousel title={<h2 id="problemas" data-reveal>Os problemas que mais pesam na operação.</h2>}>
              {cases.map((c) => (
                <li key={c.name} className="card">
                  <img src={`/fotos/${c.photo}-v.webp`} alt="" loading="lazy" draggable={false} />
                  <span className="card-name">{c.name}</span>
                  <p>{c.text}</p>
                </li>
              ))}
            </Carousel>
          </section>

          <section id="plataforma" className="platform" data-dark aria-labelledby="plataforma-titulo">
            <div className="silk" aria-hidden="true">
              <img src="/fotos/escuro.webp" alt="" loading="lazy" />
              <img src="/fotos/seda.webp" alt="" loading="lazy" className="top" />
            </div>
            <div className="dots" aria-hidden="true" />
            <AgentTags />
            <div className="band">
              <div className="band-copy" data-reveal>
                <p className="band-brand"><b>Toruz</b> AI</p>
                <h2 id="plataforma-titulo">Uma camada de agentes para a empresa inteira.</h2>
                <p>Cada agente tem um dono humano, um registro de tudo o que fez e um ponto de aprovação.</p>
                <details className="modules">
                  <summary className="chip-btn">Ver os módulos</summary>
                  <ul>
                    {modules.map((m) => (
                      <li key={m.name}><h3>{m.name}</h3><p>{m.does}</p></li>
                    ))}
                  </ul>
                </details>
              </div>
            </div>

            <div id="como" className="duo w-wrap">
              <article className="dark-card" data-reveal>
                <img src="/fotos/industria.webp" alt="" loading="lazy" />
                <div>
                  <h3>Diagnóstico antes de construir.</h3>
                  <p>Entrevistamos cada área e colocamos as oportunidades em ordem, por horas e reais.</p>
                  <a className="chip-btn" href="#diagnostico">Agendar diagnóstico</a>
                </div>
              </article>
              <article className="dark-card" data-reveal>
                <img src="/fotos/combustivel.webp" alt="" loading="lazy" />
                <div>
                  <h3>Operação contínua, não projeto.</h3>
                  <p>Um módulo por vez em produção. Depois: monitoramento, correções, novos agentes e um relatório mensal.</p>
                  <a className="chip-btn" href="#equipe">Como trabalhamos</a>
                </div>
              </article>
            </div>
          </section>

          <section className="w-sec feed-sec" aria-labelledby="feed-titulo">
            <div className="w-wrap feed-grid">
              <div className="feed-copy" data-reveal>
                <p className="kicker">Agentes em ação</p>
                <h2 id="feed-titulo">Cada passo registrado. Cada decisão com dono.</h2>
                <p>Os agentes fazem o trabalho repetitivo e param onde uma pessoa precisa decidir. Tudo fica no registro, do pedido à nota.</p>
                <p className="fine">Exemplo ilustrativo. Experimente aprovar.</p>
              </div>
              <AgentFeed />
            </div>
          </section>

          <section id="setores" className="w-sec sectors" aria-labelledby="setores-titulo">
            <h2 id="setores-titulo" className="w-wrap center" data-reveal>Dentro de operações que não podem parar</h2>
            <div className="w-wrap">
              <Sectors />
            </div>
          </section>

          <section id="equipe" className="team" data-dark aria-labelledby="equipe-titulo">
            <img className="team-bg" src="/fotos/equipe.webp" alt="" loading="lazy" />
            <div className="w-wrap team-row" data-reveal>
              <h2 id="equipe-titulo">A equipe que coloca agentes para trabalhar.</h2>
              <p>Desenhamos com cada área, construímos em ciclos de duas semanas e seguimos operando com você.</p>
            </div>
            <div className="w-wrap team-cards">
              <div id="diagnostico" className="light-card" tabIndex={-1}>
                <h3>Agendar diagnóstico</h3>
                <ContactForm />
              </div>
              <a className="glass-card" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener">
                <h3>Falar no WhatsApp</h3>
                <span className="arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </section>
        </div>
      </main>

      <footer className="foot" data-dark>
        <div className="w-wrap foot-grid">
          <div className="foot-brand">
            <Lockup />
            <p>Transforme sua operação com a Toruz AI.</p>
            <a className="pill small" href="#diagnostico">Agendar diagnóstico</a>
            <p className="fine">© 2026 Toruz AI</p>
          </div>
          <nav aria-label="Plataforma">
            <h4>Plataforma</h4>
            {modules.map((m) => <a key={m.name} href="#plataforma">{m.name}</a>)}
          </nav>
          <nav aria-label="Setores">
            <h4>Setores</h4>
            {sectors.map((s) => <a key={s.id} href="#setores">{s.name}</a>)}
          </nav>
          <nav aria-label="Empresa">
            <h4>Empresa</h4>
            {nav.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
            <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener">WhatsApp</a>
          </nav>
        </div>
        <p className="foot-tag w-wrap" lang="en">Intelligence comes full circle.</p>
        <p className="foot-word" aria-hidden="true">toruz</p>
      </footer>
    </>
  );
}
