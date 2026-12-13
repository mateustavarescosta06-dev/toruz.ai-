"use client";

import { useState } from "react";

const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP?.replace(/\D/g, "");

export function ContactForm() {
  const [missing, setMissing] = useState(false);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!whatsapp) {
      setMissing(true);
      return;
    }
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
      <button type="submit" className="button">Agendar diagnóstico</button>
      <p className="note" role="status">
        {missing
          ? "O WhatsApp comercial ainda não foi configurado neste site, então a mensagem não foi enviada."
          : "Abre uma conversa no WhatsApp com a mensagem pronta. Você revisa antes de enviar."}
      </p>
    </form>
  );
}
