import type { Metadata } from "next";

/** Título, descrição, endereço oficial e compartilhamento de uma página interna. */
export function pageMeta(title: string, description: string, url: string): Metadata {
  // O ?v muda quando a capa muda, para WhatsApp e LinkedIn não mostrarem a antiga guardada.
  const images = [{ url: "/opengraph-image.jpg?v=2", width: 1200, height: 630 }];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "pt_BR", siteName: "Toruz AI", title, description, url, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
