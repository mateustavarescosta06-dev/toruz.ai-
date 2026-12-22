import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Contact } from "@/components/Contact";
import { Cursor } from "@/components/Cursor";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Reveal } from "@/components/Reveal";
import { SceneInView } from "@/components/SceneInView";
import { SectorSteps } from "@/components/SectorSteps";
import { SmoothScroll } from "@/components/SmoothScroll";
import { cycles, sectors } from "@/lib/content";
import { sectorPages } from "@/lib/sectorPages";

export const dynamicParams = false;

export function generateStaticParams() {
  return sectorPages.map((p) => ({ id: p.id }));
}

const find = (id: string) => {
  const page = sectorPages.find((p) => p.id === id);
  const sector = sectors.find((s) => s.id === id);
  const cycle = cycles.find((c) => c.id === sector?.cycle);
  return page && sector && cycle ? { page, sector, cycle } : null;
};

export async function generateMetadata({ params }: PageProps<"/setores/[id]">): Promise<Metadata> {
  const { id } = await params;
  const found = find(id);
  if (!found) return {};
  const { page, sector } = found;
  const title = `IA para ${sector.name.toLowerCase()} | Toruz AI`;
  const url = `/setores/${id}`;
  const images = [{ url: "/opengraph-image.jpg", width: 1200, height: 630 }];
  return {
    title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "pt_BR", siteName: "Toruz AI", title, description: page.description, url, images },
    twitter: { card: "summary_large_image", title, description: page.description, images },
  };
}

/** Ícones de linha dos três ganhos, na mesma espessura dos das regras de controle. */
const icons = {
  fluxo: <svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.2" /><circle cx="18" cy="6" r="2.2" /><circle cx="12" cy="18" r="2.2" /><path d="M6 8.2v1.3a3 3 0 003 3h6a3 3 0 003-3V8.2M12 12.5v3.3" /></svg>,
  margem: <svg viewBox="0 0 24 24"><path d="M4 4v16h16" /><path d="M8 15l3.5-4 3 2.5L20 7M16.5 7H20v3.5" /></svg>,
  aviso: <svg viewBox="0 0 24 24"><path d="M4 5h16v11H11l-4 3.5V16H4z" /><path d="M8.5 10.5h7" /></svg>,
};

/**
 * Página de um setor, na ordem das páginas de setor da Wonderful: foto que escurece até o preto com o nome e uma
 * frase ao lado de um fio, os três ganhos, cada etapa com a foto dela, o porquê com o agente trabalhando e o contato.
 */
export default async function SectorPage({ params }: PageProps<"/setores/[id]">) {
  const { id } = await params;
  const found = find(id);
  if (!found) notFound();
  const { page, sector, cycle } = found;

  return (
    <>
      <a className="skip" href="#diagnostico">Ir para o contato</a>
      <Header current="#setores" />
      <Reveal />
      <SmoothScroll />
      <Cursor />

      <main>
        <section className="sx-hero" data-dark aria-labelledby="setor-titulo">
          <picture>
            <source media="(max-width: 860px), (max-aspect-ratio: 1/1)" srcSet={`/fotos/${sector.photo}-v.webp`} />
            <img src={`/fotos/${sector.photo}.webp`} alt="" fetchPriority="high" style={{ objectPosition: page.focus }} />
          </picture>
          <div className="w-wrap sx-copy">
            <h1 id="setor-titulo">{sector.name}</h1>
            <p>{page.intro}</p>
          </div>
          <ul className="w-wrap sx-systems" aria-label="Sistemas e canais que os agentes usam">
            {page.systems.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </section>

        <section className="sx-gains" data-dark aria-labelledby="ganhos-titulo">
          <div className="w-wrap">
            <h2 id="ganhos-titulo" data-reveal>{page.gainsTitle}</h2>
            <ul>
              {page.gains.map((g) => (
                <li key={g.title} data-reveal>
                  <span className="sx-icon" aria-hidden="true">{icons[g.icon]}</span>
                  <h3>{g.title}</h3>
                  <p>{g.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="white">
          <section className="w-sec" aria-labelledby="etapas-titulo">
            <div className="w-wrap">
              <SectorSteps title={page.stepsTitle} steps={cycle.steps} photos={page.stepPhotos} />
            </div>
          </section>

          <section className="sx-why" aria-labelledby="porque-titulo">
            <div className="w-wrap">
              <h2 id="porque-titulo" className="sx-why-title" data-reveal>{page.whyTitle}</h2>
              <p className="sx-why-text" data-reveal>{page.whyText}</p>
              <div className="sx-why-grid">
                <SceneInView name={page.scene.agent} tools={page.scene.tools} tasks={page.scene.tasks} hue="#3a86d8" />
                <ul>
                  {page.why.map((w) => (
                    <li key={w.title} data-reveal>
                      <h3>{w.title}</h3>
                      <p>{w.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <Contact />
        </div>
      </main>

      <Footer />
    </>
  );
}
