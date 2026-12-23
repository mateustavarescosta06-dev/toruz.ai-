import { AgentTags } from "@/components/AgentTags";
import { AreasFlow } from "@/components/AreasFlow";
import { Carousel } from "@/components/Carousel";
import { CostCalculator } from "@/components/CostCalculator";
import { Cursor } from "@/components/Cursor";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HowWeWork } from "@/components/HowWeWork";
import { Opening } from "@/components/Opening";
import { Reveal } from "@/components/Reveal";
import { Rotator } from "@/components/Rotator";
import { Sectors } from "@/components/Sectors";
import { SmoothScroll } from "@/components/SmoothScroll";
import { areas, cases, heroWords } from "@/lib/content";
import { Wordmark } from "@/components/Wordmark";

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

          <AreasFlow />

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

          <section id="calculadora" className="w-sec calc-sec" aria-labelledby="calc-titulo">
            <div className="w-wrap">
              <CostCalculator />
            </div>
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
                <p className="band-brand"><Wordmark /></p>
                <h2 id="plataforma-titulo">Uma camada de agentes para a empresa inteira.</h2>
                <p>Cada agente tem um dono humano, um registro de tudo o que fez e um ponto de aprovação.</p>
                <a className="chip-btn" href="/plataforma">Conhecer a plataforma</a>
              </div>
            </div>

          </section>

          <HowWeWork />

          <section id="setores" className="w-sec sectors" aria-labelledby="setores-titulo">
            <h2 id="setores-titulo" className="w-wrap center" data-reveal>Dentro de operações que não podem parar</h2>
            <div className="w-wrap">
              <Sectors />
            </div>
          </section>

          <Contact />
        </div>
      </main>

      <Footer />
    </>
  );
}
