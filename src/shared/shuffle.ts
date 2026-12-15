export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const r = items.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [r[i], r[j]] = [r[j]!, r[i]!];
  }
  return r;
}

/** Hasta `n` elementos al azar del banco, sin repetir. */
export function draw<T>(bank: readonly T[], n: number, random?: () => number): T[] {
  return shuffle(bank, random).slice(0, n);
}

/** Índices 0..n-1 barajados: sirven para mostrar opciones sin perder cuál es cuál. */
export function shuffledIndexes(n: number, random?: () => number): number[] {
  return shuffle(Array.from({ length: n }, (_, i) => i), random);
}

export const prefersReducedMotion = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
