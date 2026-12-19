import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";

// Geist: sem serifa reta e precisa, como nas referências (Wonderful, Mont-Fort). O brand book pede Avenir Next LT Pro;
// a alternativa gratuita prevista nele era a Nunito Sans, trocada por uma letra menos arredondada.
const sans = Geist({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
// Geist Mono nas etiquetas, números e status dos agentes, como as etiquetas da grade da Wonderful.
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const title = "Toruz AI | IA aplicada para operações físicas";
const description =
  "A Toruz AI desenha, constrói e opera sistemas de agentes de IA para empresas físicas: financeiro, compras, estoque, documentos e operação em um só ciclo.";

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3100"),
  title,
  description,
  openGraph: { type: "website", locale: "pt_BR", siteName: "Toruz AI", title, description, url: "/" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
