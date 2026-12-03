/** Whole percentages that add up to 100: the largest remainders round up, the earlier part first. */
export function chartShares(values: readonly number[]): number[] {
  const total = values.reduce((sum, v) => sum + v, 0);
  if (!(total > 0)) return values.map(() => 0);
  const exact = values.map((v) => (v / total) * 100);
  const shares = exact.map(Math.floor);
  const missing = 100 - shares.reduce((sum, v) => sum + v, 0);
  const remainders = exact.map((v, index) => ({ index, rest: v - Math.floor(v) }));
  const roundUp = new Set(
    remainders
      .sort((a, b) => b.rest - a.rest || a.index - b.index)
      .slice(0, missing)
      .map((r) => r.index),
  );
  return shares.map((v, i) => (roundUp.has(i) ? v + 1 : v));
}
