"use client";

import { useEffect, useRef } from "react";
import { createScene, type Signals } from "@/lib/scene/engine";
import { TOTAL } from "@/lib/scene/script";
import { HUB, moduleOrigin, stageAngle, TUBE } from "@/lib/scene/shapes";

/** Canal entre os componentes da página e a cena. Fica fora do React: é lido a cada quadro. */
export const signals: Signals & { gateTarget: number } = { gate: 0, gateTarget: 0 };

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ramp = (x: number, a: number, b: number) => {
  const t = clamp((x - a) / (b - a || 1e-6));
  return t * t * (3 - 2 * t);
};

/** Salto pendente: acima de três telas, a cena escurece, troca de lugar e acende de novo. */
let jump: { top: number; light: number; done: boolean } | null = null;

function travel(top: number) {
  const far = Math.abs(top - window.scrollY) > window.innerHeight * 3;
  if (far && document.documentElement.dataset.scene !== "off") jump = { top, light: 1, done: false };
  else window.scrollTo({ top });
}

/** Leva a rolagem até uma posição do roteiro, em telas. */
export function goTo(pos: number) {
  const track = document.querySelector<HTMLElement>("[data-track]");
  if (track) travel(track.offsetTop + (pos * track.offsetHeight) / (TOTAL + 1));
}

/**
 * O palco: um canvas fixo atrás da página inteira e um relógio só.
 * A rolagem dá a posição no roteiro; a câmera, os fios e os textos leem essa mesma posição.
 */
export function Stage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const track = document.querySelector<HTMLElement>("[data-track]");
    if (!canvas || !track) return;
    const root = document.documentElement;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const calm = () => motion.matches;

    const scene = createScene(canvas, calm, signals);
    if (!scene) root.dataset.scene = "off";

    const shows = [...document.querySelectorAll<HTMLElement>("[data-show]")].map((el) => ({ el, at: el.dataset.show!.split(" ").map(Number), last: -1 }));
    const words = [...document.querySelectorAll<HTMLElement>("[data-lit]")].map((el) => ({ el, at: Number(el.dataset.lit), last: -1 }));
    const tags = [...document.querySelectorAll<HTMLElement>("[data-tag]")].map((el) => {
      const [kind, k] = el.dataset.tag!.split(":");
      return { el, kind, k: Number(k) };
    });
    const focusable = [...document.querySelectorAll<HTMLElement>("[data-focus]")].map((el) => ({ el, at: el.dataset.focus!.split(" ").map(Number) }));
    const hub = document.querySelector<HTMLElement>("[data-hub]");

    let unit = 1;
    let top = 0;
    const measure = () => {
      unit = track.offsetHeight / (TOTAL + 1);
      top = track.offsetTop;
      scene?.resize();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    observer.observe(canvas);
    measure();

    const here = () => (window.scrollY - top) / unit;
    let pos = here();
    let intro = calm() || pos > 0.5 ? 1 : 0;
    let last = performance.now();
    const start = last;
    let frame = 0;
    let swayX = 0;
    let swayY = 0;
    let aimX = 0;
    let aimY = 0;
    let slow = 0;
    let seen = 0;
    let quality = 1;

    const stage = track.querySelector<HTMLElement>(".stage")!;

    const paint = (now: number) => {
      const el = (now - last) / 1000;
      const dt = Math.min(Math.max(el, 0.001), 0.1);
      last = now;
      const time = (now - start) / 1000;

      if (jump) {
        jump.light = clamp(jump.light + (jump.done ? dt / 0.6 : -dt / 0.28));
        if (!jump.done && jump.light === 0) {
          window.scrollTo({ top: jump.top, behavior: "instant" });
          pos = here();
          jump.done = true;
        }
        const light = jump.light * jump.light * (3 - 2 * jump.light);
        scene?.dim(light);
        stage.style.opacity = light === 1 ? "" : light.toFixed(3);
        if (jump.done && jump.light === 1) jump = null;
      }

      const before = pos;
      const goal = here();
      pos = calm() ? goal : pos + (goal - pos) * (1 - Math.exp(-dt * 8.5));
      if (Math.abs(goal - pos) < 0.0004) pos = goal;
      const speed = (pos - before) / dt;
      intro = Math.min(1, intro + dt / 2.9);
      signals.gate += (signals.gateTarget - signals.gate) * (1 - Math.exp(-dt * 2.4));

      for (const s of shows) {
        const [a, b, c, d] = s.at;
        const o = ramp(pos, a, b) * (1 - ramp(pos, c, d));
        if (Math.abs(o - s.last) < 0.003 && !(o === 0 && s.last !== 0) && !(o === 1 && s.last !== 1)) continue;
        s.last = o;
        s.el.style.opacity = o.toFixed(3);
        // Os textos entram em foco, como a imagem.
        s.el.style.filter = o > 0.001 && o < 0.999 && !calm() ? `blur(${((1 - o) * 10).toFixed(1)}px)` : "";
        s.el.toggleAttribute("data-on", o > 0.6);
      }
      for (const w of words) {
        const o = 0.2 + 0.8 * ramp(pos, w.at, w.at + 0.12);
        if (Math.abs(o - w.last) < 0.004) continue;
        w.last = o;
        w.el.style.opacity = o.toFixed(3);
      }

      for (const f of focusable) f.el.toggleAttribute("data-now", pos >= f.at[0] && pos < f.at[1]);

      // Enquanto a abertura cobre a tela (posições bem antes de zero), a cena descansa.
      if (scene && pos > -2) {
        swayX += (aimX - swayX) * (1 - Math.exp(-dt * 2.5));
        swayY += (aimY - swayY) * (1 - Math.exp(-dt * 2.5));
        if (!calm()) scene.sway(swayX, swayY);
        scene.render(pos, speed, time, dt, calm() ? 1 : intro);
        const spin = scene.look().spin;
        for (const t of tags) {
          const r = 1 + TUBE * 1.07 + 0.07;
          const p = t.kind === "stage" ? scene.project([r * Math.cos(stageAngle(t.k)), r * Math.sin(stageAngle(t.k)), 0.1], spin) : scene.project(moduleOrigin(t.k));
          t.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
        }
        if (hub) {
          const p = scene.project(HUB);
          hub.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
        }
        // Se a máquina não acompanha, a cena perde nitidez em vez de perder fluidez.
        if (time > 1.5 && el < 0.25 && ++seen > 45) {
          if (el > 0.024) slow++;
          if (seen > 105) {
            if (slow > 30 && quality > 0.3) scene.quality((quality *= 0.66));
            seen = 45;
            slow = 0;
          }
        }
      }
      frame = requestAnimationFrame(paint);
    };
    frame = requestAnimationFrame(paint);

    const point = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      aimX = (e.clientX / window.innerWidth) * 2 - 1;
      aimY = 1 - (e.clientY / window.innerHeight) * 2;
    };
    // Quem navega por teclado chega a um controle de outra cena: a rolagem vai até ele.
    const focus = (e: FocusEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-show]");
      if (!el || !(e.target as HTMLElement).matches(":focus-visible")) return;
      const [, b, c] = el.dataset.show!.split(" ").map(Number);
      if (pos < b - 0.02 || pos > c + 0.02) goTo(Math.max(0, b + Math.min(0.1, (c - b) / 2)));
    };
    // Links internos usam o salto com corte; o foco vai junto, para quem usa teclado ou leitor de tela.
    const link = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      const target = a && document.getElementById(a.hash.slice(1));
      if (!target || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      history.pushState(null, "", a.hash);
      travel(target.getBoundingClientRect().top + window.scrollY);
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    };
    const lost = (e: Event) => {
      e.preventDefault();
      root.dataset.scene = "off";
    };
    window.addEventListener("pointermove", point, { passive: true });
    document.addEventListener("focusin", focus);
    document.addEventListener("click", link);
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", point);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("click", link);
      canvas.removeEventListener("webglcontextlost", lost);
    };
  }, []);

  return <canvas ref={ref} className="scene" aria-hidden="true" />;
}
