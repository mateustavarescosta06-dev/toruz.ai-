/** Frase que acende palavra por palavra com a rolagem. at é onde começa e termina de acender. */
export function Lit({ children, at }: { children: string; at: [number, number] }) {
  const words = children.split(" ");
  return words.map((w, i) => (
    <span key={i}>
      <span data-lit={(at[0] + ((at[1] - at[0]) * i) / Math.max(1, words.length - 1)).toFixed(3)}>{w}</span>{" "}
    </span>
  ));
}
