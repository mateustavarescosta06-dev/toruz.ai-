"use client";

import { whatsapp } from "@/lib/content";

export function ContactForm() {
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = `Olá, sou ${data.get("nome")}, da ${data.get("empresa")}. Quero agendar um diagnóstico. O que mais toma tempo hoje: ${data.get("dor")}`;
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  return (
    <form className="contact" onSubmit={submit}>
      <label>
        Seu nome
        <input name="nome" autoComplete="name" required />
      </label>
      <label>
        Empresa
        <input name="empresa" autoComplete="organization" required />
      </label>
      <label className="full">
        O que mais toma tempo da sua equipe hoje?
        <textarea name="dor" rows={3} required />
      </label>
      <button type="submit" className="pill button">Agendar diagnóstico</button>
      <p className="note">Abre uma conversa no WhatsApp com a mensagem pronta. Você revisa antes de enviar.</p>
    </form>
  );
}
