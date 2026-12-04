/** A finite number, otherwise `null` (a missing value). */
export function chartNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** One decimal is enough for SVG coordinates. */
export function chartRound(value: number): number {
  return Math.round(value * 10) / 10;
}

/** Path through all points; a missing value (`null`) interrupts the line. */
export function chartLinePath(xs: readonly number[], ys: readonly (number | null)[]): string {
  let d = '';
  let pen = false;
  xs.forEach((x, i) => {
    const y = ys[i] ?? null;
    if (y !== null) d += `${pen ? 'L' : 'M'}${chartRound(x)} ${chartRound(y)}`;
    pen = y !== null;
  });
  return d;
}
