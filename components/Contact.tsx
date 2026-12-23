import { ContactForm } from "@/components/ContactForm";
import { whatsapp } from "@/lib/content";

/** A equipe e o pedido de diagnóstico, no fim de todas as páginas. */
export function Contact() {
  return (
    <section id="equipe" className="team" data-dark aria-labelledby="equipe-titulo">
      <img className="team-bg" src="/fotos/equipe.webp" alt="" loading="lazy" />
      <div className="w-wrap team-row" data-reveal>
        <h2 id="equipe-titulo">A equipe que coloca agentes para trabalhar.</h2>
        <p>Desenhamos com cada área, construímos em ciclos de duas semanas e seguimos operando com você.</p>
      </div>
      <div className="w-wrap team-cards">
        <div id="diagnostico" className="light-card" tabIndex={-1} data-reveal>
          <h3>Agendar diagnóstico</h3>
          <ContactForm />
        </div>
        <a className="glass-card" data-reveal href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener">
          <h3>Falar no WhatsApp</h3>
          <span className="arrow" aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}
