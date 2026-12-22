"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { AgentScene } from "@/components/AgentScene";

/** A cena do agente fora da home: só começa a digitar quando aparece na tela. */
export function SceneInView(props: Omit<ComponentProps<typeof AgentScene>, "run">) {
  const box = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);

  useEffect(() => {
    if (!box.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setRun(true);
      io.disconnect();
    }, { threshold: 0.4 });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);

  return <div ref={box}><AgentScene {...props} run={run} /></div>;
}
