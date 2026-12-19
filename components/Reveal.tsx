"use client";

import { useEffect } from "react";

const clamp = (x: number) => Math.min(1, Math.max(0, x));

/**
 * Movimento das seções brancas, como na Wonderful:
 * títulos entram desfocados ([data-reveal]) e a frase grande escurece palavra por palavra com a rolagem ([data-words]).
 */
export function Reveal() {
  useEffect(() => {
    document.documentElement.classList.add("js");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
    // Títulos entram palavra por palavra, desfocados e ganhando foco, como na Wonderful.
    for (const el of items) {
      const heads = el.tagName === "H2" ? [el] : [...el.querySelectorAll<HTMLElement>("h2")];
      for (const h of heads) {
        if ("split" in h.dataset) continue;
        h.dataset.split = "";
        const words = (h.textContent ?? "").trim().split(/\s+/);
        h.setAttribute("aria-label", words.join(" "));
        h.innerHTML = words.map((w, k) => `<span class="wd" aria-hidden="true" style="--d:${(k * 0.055).toFixed(3)}s">${w.replace(/</g, "&lt;")}</span>`).join(" ");
      }
    }
    const words = [...document.querySelectorAll<HTMLElement>("[data-words]")].map((el) => ({ el, spans: [...el.querySelectorAll<HTMLElement>("span")] }));

    if (calm) {
      items.forEach((el) => el.setAttribute("data-in", ""));
      words.forEach((w) => w.spans.forEach((s) => s.setAttribute("data-on", "")));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    items.forEach((el) => io.observe(el));

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const w of words) {
        const r = w.el.getBoundingClientRect();
        // Começa quando a frase entra pela parte de baixo e termina quando chega ao meio da tela.
        const p = clamp((vh * 0.9 - r.top) / (vh * 0.9 - vh * 0.5 + r.height * 0.5));
        const n = Math.round(p * w.spans.length);
        w.spans.forEach((s, k) => s.toggleAttribute("data-on", k < n));
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
