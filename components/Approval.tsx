"use client";

import { useRef, useState } from "react";
import { quotes } from "@/lib/content";

export function Approval() {
  const [approved, setApproved] = useState(false);
  const undo = useRef<HTMLButtonElement>(null);
  const approve = useRef<HTMLButtonElement>(null);

  // O botão clicado sai da tela, então o foco acompanha o que entrou no lugar.
  const set = (value: boolean) => {
    setApproved(value);
    requestAnimationFrame(() => (value ? undo : approve).current?.focus({ preventScroll: true }));
  };

  return (
    <figure className="approval">
      <div className="order">
        <h3>Pedido de compra: 4 filtros de óleo</h3>
        <p>O agente recomenda o Fornecedor B. O C é mais barato, mas entrega depois da inspeção marcada.</p>
        <table>
          <thead>
            <tr>
              <th scope="col">Fornecedor</th>
              <th scope="col">Preço</th>
              <th scope="col">Entrega</th>
            </tr>
          </thead>
          <tbody>
            {quotes.map((q) => (
              <tr key={q.supplier} className={q.pick ? "pick" : undefined}>
                <th scope="row">{q.supplier}</th>
                <td>{q.price}</td>
                <td>{q.term}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {approved ? (
          <p className="done">
            Pedido aprovado.
            <button ref={undo} type="button" className="link" onClick={() => set(false)}>
              Refazer o exemplo
            </button>
          </p>
        ) : (
          <button ref={approve} type="button" className="button" onClick={() => set(true)}>
            Aprovar pedido
          </button>
        )}
      </div>
      <div className="log">
        <h3>Registro</h3>
        <ol aria-live="polite">
          <li><time>08:02</time> Agente de estoque avisou: filtros no ponto de reposição</li>
          <li><time>08:03</time> Agente de compras pediu cotação a 3 fornecedores</li>
          <li><time>10:41</time> Agente de compras comparou as respostas e recomendou o Fornecedor B</li>
          {approved ? (
            <>
              <li className="new"><time>10:58</time> Você aprovou o pedido</li>
              <li className="new"><time>10:58</time> Agente de compras enviou o pedido ao Fornecedor B</li>
            </>
          ) : (
            <li className="waiting"><time>Agora</time> Aguardando a sua aprovação</li>
          )}
        </ol>
      </div>
      <figcaption>Exemplo ilustrativo, com dados fictícios. Aprove o pedido para ver o registro mudar.</figcaption>
    </figure>
  );
}
