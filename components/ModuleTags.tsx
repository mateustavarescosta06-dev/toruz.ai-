"use client";

import { modules } from "@/lib/content";
import { BEAT } from "@/lib/scene/script";
import { goTo } from "./Stage";

const at = (k: number) => BEAT.modules + k * BEAT.module;

/** Nome de cada módulo no começo da sua corrente de luz, e a descrição dentro do anel. */
export function ModuleTags() {
  return (
    <>
      <ul className="tags">
        {modules.map((m, k) => (
          <li key={m.name} className="tag module-tag" data-tag={`module:${k}`}>
            <button type="button" onClick={() => goTo(at(k) + BEAT.module / 2)} data-focus={`${at(k).toFixed(3)} ${at(k + 1).toFixed(3)}`}>
              {m.name}
            </button>
          </li>
        ))}
      </ul>
      <div className="hub" data-hub>
        {modules.map((m, k) => (
          <div key={m.name} data-show={[k ? at(k) - 0.03 : at(0) - 0.25, k ? at(k) + 0.05 : at(0) - 0.05, k === modules.length - 1 ? at(k + 1) + 0.1 : at(k + 1) - 0.08, k === modules.length - 1 ? at(k + 1) + 0.3 : at(k + 1) - 0.01].map((n) => n.toFixed(3)).join(" ")}>
            <h3>{m.name}</h3>
            <p>{m.does}</p>
          </div>
        ))}
      </div>
    </>
  );
}
