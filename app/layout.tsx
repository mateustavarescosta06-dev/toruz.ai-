import type { Metadata, Viewport } from "next";
import { Nunito_Sans } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";

// Alternativa gratuita prevista no brand book, até a licença da Avenir Next LT Pro.
const sans = Nunito_Sans({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-sans", display: "swap" });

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
    <html lang="pt-BR" className={sans.variable}>
      <body>{children}</body>
    </html>
  );
}
