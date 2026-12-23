import { capHeight, wordmark } from "@/lib/wordmark";

/**
 * O nome da marca, com as letras próprias da Toruz (desenhadas em marca/letreiro.py).
 * Segue o font-size e a cor do texto em volta e assenta na mesma linha de base.
 * `small` usa o corte reforçado, para o menu e as assinaturas.
 */
export function Wordmark({ small = false }: { small?: boolean }) {
  const { width, d } = small ? wordmark.small : wordmark.display;
  return (
    <svg className="wordmark" viewBox={`0 0 ${width} ${capHeight}`} role="img" aria-label="Toruz AI">
      <path fill="currentColor" d={d} />
    </svg>
  );
}
