"use client";

import { useRef, useState } from "react";
import { quotes } from "@/lib/content";
import { signals } from "./Stage";

/** O ponto de aprovação. A luz chega até o cartão e só segue quando alguém aprova. */
export function Approval() {
  const [approved, setApproved] = useState(false);
  const undo = useRef<HTMLButtonElement>(null);
  const approve = useRef<HTMLButtonElement>(null);

  // O botão clicado sai da tela, então o foco acompanha o que entrou no lugar.
  const set = (value: boolean) => {
    signals.gateTarget = value ? 1 : 0;
    setApproved(value);
    requestAnimationFrame(() => (value ? undo : approve).current?.focus({ preventScroll: true }));
  };

  return (
    <figure className="gate">
      <h3>Compra de 4 filtros de óleo</h3>
      <table>
        <thead className="sr">
          <tr>
            <th scope="col">Fornecedor</th>
            <th scope="col">Preço</th>
            <th scope="col">Entrega</th>
          </tr>
        </thead>
        <tbody>
          {quotes.map((q) => (
            <tr key={q.supplier} className={q.pick ? "best" : undefined}>
              <th scope="row">{q.supplier}</th>
              <td>{q.price}</td>
              <td>{q.term}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="why">O agente recomenda o Fornecedor B: o C é mais barato, mas entrega depois da inspeção marcada.</p>
      <div className="gate-foot">
        {approved ? (
          <button ref={undo} type="button" className="pill ghost" onClick={() => set(false)}>
            Refazer o exemplo
          </button>
        ) : (
          <button ref={approve} type="button" className="pill" onClick={() => set(true)}>
            Aprovar pedido
          </button>
        )}
        <p role="status">{approved ? "Aprovado por você. Pedido enviado e registrado." : "Aguardando a sua aprovação"}</p>
      </div>
      <figcaption>Exemplo ilustrativo, com dados fictícios.</figcaption>
    </figure>
  );
}
