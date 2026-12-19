"use client";

import { useEffect, useRef } from "react";
import { agentTasks } from "@/lib/content";

/** Espaçamento da grade de pontos da faixa (o mesmo do CSS de .dots). */
const GX = 140;
const GY = 106;
const OX = 30;
const OY = 40;

/**
 * Etiquetas de agentes, como na faixa do produto da Wonderful: surgem num ponto da grade, digitam a
 * tarefa letra por letra, ficam um pouco e somem; outra surge em outro ponto. Sempre umas três ao mesmo tempo.
 */
export function AgentTags() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers = new Set<number>();
    let alive = true;
    let next = 0;
    let visible = false;
    const busy = new Set<string>();

    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        if (alive) fn();
      }, ms);
      timers.add(id);
    };

    /** Um ponto da grade longe do texto do meio e das bordas. */
    const spot = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      for (let tries = 0; tries < 30; tries++) {
        const i = Math.floor(Math.random() * Math.floor((w - OX - 260) / GX));
        const j = Math.floor(Math.random() * Math.floor((h - OY - 60) / GY));
        // O ponto fica no centro de cada célula da grade; a etiqueta encosta o quadradinho nele.
        const x = OX + i * GX + GX / 2 - 13;
        const y = OY + j * GY + GY / 2 - 13;
        const cx = Math.abs(x + 90 - w / 2) / w;
        const cy = Math.abs(y - h / 2) / h;
        const key = `${i}:${j}`;
        if ((cx < 0.27 && cy < 0.26) || busy.has(key) || y < 70) continue;
        return { x, y, key };
      }
      return null;
    };

    const spawn = () => {
      if (!visible) return;
      const at = spot();
      if (!at) return;
      busy.add(at.key);
      const text = agentTasks[next++ % agentTasks.length];
      const tag = document.createElement("span");
      tag.className = "tagline live";
      tag.style.left = `${at.x}px`;
      tag.style.top = `${at.y}px`;
      tag.innerHTML = '<i></i><b></b><span class="caret"></span>';
      const label = tag.querySelector("b")!;
      box.appendChild(tag);
      requestAnimationFrame(() => tag.classList.add("on"));
      let k = 0;
      const type = () => {
        label.textContent = text.slice(0, ++k);
        if (k < text.length) later(type, calm ? 0 : 38 + Math.random() * 30);
        else
          later(() => {
            tag.classList.add("done");
            later(() => {
              tag.classList.remove("on");
              later(() => {
                tag.remove();
                busy.delete(at.key);
              }, 500);
            }, 2200);
          }, 300);
      };
      later(type, 350);
    };

    const loop = () => {
      spawn();
      later(loop, 1400 + Math.random() * 900);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(box);
    later(loop, 600);
    return () => {
      alive = false;
      timers.forEach((id) => window.clearTimeout(id));
      io.disconnect();
      box.querySelectorAll(".tagline.live").forEach((t) => t.remove());
    };
  }, []);

  return <div ref={ref} className="agent-tags" aria-hidden="true" />;
}
