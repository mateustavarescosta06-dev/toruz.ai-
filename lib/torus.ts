/** Estado que a página passa ao desenho do torus. Fica fora do React: muda a cada clique, é lido a cada quadro. */
export const torusState = {
  /** Etapa destacada no ciclo, de 0 a STEPS - 1. */
  step: 0,
};

export const STEPS = 7;

/** Ângulo da etapa no anel, em radianos. A primeira fica no topo e as outras seguem no sentido horário. */
export const stepAngle = (i: number) => Math.PI / 2 - (i / STEPS) * Math.PI * 2;

export const TUBE = 0.54;
