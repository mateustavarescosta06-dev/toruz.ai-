import { Lockup } from "@/components/Lockup";
import { FootWord } from "@/components/FootWord";
import { modules, nav, sectors, whatsapp } from "@/lib/content";
import { pageFor } from "@/lib/routes";
import { hasPage } from "@/lib/sectorPages";

/** Rodapé de todas as páginas. Os links levam às páginas ou às seções da inicial; o do diagnóstico, ao formulário da própria página. */
export function Footer({ contact = "#diagnostico" }: { contact?: string }) {
  return (
    <footer className="foot" data-dark>
      <div className="w-wrap foot-close" data-reveal>
        <h2>Transforme sua operação com a Toruz AI.</h2>
        <a className="pill ghost" href={contact}>Agendar diagnóstico</a>
      </div>
      <div className="w-wrap foot-grid">
        <div className="foot-brand" data-reveal>
          <Lockup />
          <p className="fine">© 2026 Toruz AI</p>
        </div>
        <nav aria-label="Plataforma" data-reveal>
          <h4>Plataforma</h4>
          {modules.map((m) => <a key={m.name} href={`/plataforma#${m.id}`}>{m.name}</a>)}
        </nav>
        <nav aria-label="Setores" data-reveal>
          <h4>Setores</h4>
          {sectors.map((s) => <a key={s.id} href={hasPage(s.id) ? `/setores/${s.id}` : "/#setores"}>{s.name}</a>)}
        </nav>
        <nav aria-label="Empresa" data-reveal>
          <h4>Empresa</h4>
          <a href="/ia-na-operacao">IA na operação</a>
          {nav.map((item) => <a key={item.href} href={pageFor(item.href)}>{item.label}</a>)}
          <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener">WhatsApp</a>
        </nav>
      </div>
      <p className="foot-tag w-wrap" lang="en">Intelligence comes full circle.</p>
      <FootWord />
    </footer>
  );
}
