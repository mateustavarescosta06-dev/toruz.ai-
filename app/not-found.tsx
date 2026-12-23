import type { Metadata } from "next";
import { Cursor } from "@/components/Cursor";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Reveal } from "@/components/Reveal";
import { SmoothScroll } from "@/components/SmoothScroll";
import { sectors } from "@/lib/content";

export const metadata: Metadata = {
  title: "Página não encontrada | Toruz AI",
  description: "A página que você procura não existe ou mudou de endereço.",
  alternates: { canonical: null },
};

/** Endereço que não existe: a estrada, uma frase e os atalhos para as páginas do site. */
export default function NotFound() {
  return (
    <>
      <Header current="#404" contact="/#diagnostico" />
      <Reveal />
      <SmoothScroll />
      <Cursor />

      <main>
        <section className="sx-hero nf" data-dark aria-labelledby="nf-titulo">
          <picture>
            <source media="(max-width: 860px), (max-aspect-ratio: 1/1)" srcSet="/fotos/logistica-v.webp" />
            <img src="/fotos/logistica.webp" alt="" />
          </picture>
          <div className="w-wrap sx-copy">
            <h1 id="nf-titulo">Esta estrada não leva a lugar nenhum.</h1>
            <p>A página que você procura não existe ou mudou de endereço.</p>
            <div className="actions">
              <a className="pill" href="/">Voltar ao início</a>
              <a className="pill ghost" href="/plataforma">Conhecer a plataforma</a>
            </div>
          </div>
          <nav className="w-wrap" aria-label="Setores">
            <ul className="sx-systems nf-links">
              {sectors.map((s) => <li key={s.id}><a href={`/setores/${s.id}`}>{s.name}</a></li>)}
            </ul>
          </nav>
        </section>
      </main>

      <Footer contact="/#diagnostico" />
    </>
  );
}
