/**
 * Gradiente Aurora em luz, na ordem do brand book: petróleo, jade, ouro, âmbar e brasa.
 * As amostras impressas são tinta; aqui a cor é emitida sobre preto, então os matizes e as posições
 * seguem o símbolo luminoso, medido fio a fio. A emenda entre brasa e petróleo é prata, como nele.
 *
 * Cada parada é [posição de 0 a 1, vermelho, verde, azul].
 */
export const AURORA: readonly (readonly [number, number, number, number])[] = [
  [0, 0.06, 0.52, 0.94], // petróleo
  [0.1, 0.08, 0.66, 0.97],
  [0.2, 0.13, 0.82, 0.95],
  [0.31, 0.28, 0.88, 0.74], // jade
  [0.415, 0.78, 0.9, 0.36],
  [0.5, 1, 0.8, 0.16], // ouro
  [0.61, 1, 0.55, 0.1], // âmbar
  [0.73, 1, 0.35, 0.1],
  [0.85, 0.94, 0.17, 0.11], // brasa
  [0.93, 0.68, 0.63, 0.65], // prata
  [1, 0.06, 0.52, 0.94],
];
