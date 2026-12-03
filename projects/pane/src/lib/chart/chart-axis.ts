const MULTIPLES = [0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10];
/** Space between two labels of the x-axis. */
const LABEL_GAP = 8;

/** `true` when every value is a whole number: the axis then never shows fractions. */
export function chartWhole(values: readonly (number | null)[]): boolean {
  return values.every((v) => v === null || Number.isInteger(v));
}

/** Two to four clean axis values that span `low` … `high` and include zero. */
export function chartTicks(low: number, high: number, whole: boolean): number[] {
  const from = Math.min(0, low);
  let to = Math.max(0, high);
  if (to === from) to = 1;
  const span = to - from;
  const magnitude = 10 ** Math.floor(Math.log10(span));
  let best: { first: number; count: number; step: number } | null = null;
  let bestRank = Infinity;
  for (const multiple of MULTIPLES) {
    const step = multiple * magnitude;
    const first = Math.floor(from / step + 1e-9);
    const count = Math.ceil(to / step - 1e-9) - first;
    if (count < 1 || count > 3) continue;
    if (whole && Math.abs(step - Math.round(step)) > 1e-9) continue;
    // two or three steps first, then the least headroom
    const rank =
      (count < 2 ? 1e9 : 0) + Math.round(((count * step) / magnitude) * 1000) - count / 10;
    if (rank < bestRank) {
      best = { first, count, step };
      bestRank = rank;
    }
  }
  if (!best) return [from, to];
  const { first, count, step } = best;
  return Array.from({ length: count + 1 }, (_, k) => Number(((first + k) * step).toPrecision(12)));
}

/** One line of text, cut with “…” until it fits into `max`. */
export function chartFit(text: string, max: number, width: (text: string) => number): string {
  if (width(text) <= max) return text;
  for (let length = text.length - 1; length > 1; length--) {
    const cut = `${text.slice(0, length).trimEnd()}…`;
    if (width(cut) <= max) return cut;
  }
  return `${text.slice(0, 1)}…`;
}

export interface ChartAxisLabel {
  index: number;
  x: number;
}

/**
 * The labels of the x-axis that fit side by side: every n-th one, each kept inside `min` … `max`.
 * With `keepLast` the last label always stays and a neighbour that would touch it gives way.
 */
export function chartThin(
  xs: readonly number[],
  widths: readonly number[],
  min: number,
  max: number,
  keepLast: boolean,
): ChartAxisLabel[] {
  const boxes = xs.map((center, index) => {
    const half = (widths[index] ?? 0) / 2;
    const x = Math.max(min + half, Math.min(max - half, center));
    return { index, x, from: x - half, to: x + half };
  });
  type Box = (typeof boxes)[number];
  const fits = (a: Box | undefined, b: Box) => !a || a.to + LABEL_GAP <= b.from;
  const last = boxes.at(-1);
  let shown: Box[] = [];
  for (let step = 1; step <= boxes.length; step++) {
    shown = boxes.filter((b) => b.index % step === 0);
    if (keepLast && last && shown.at(-1) !== last) {
      while (shown.length > 1 && !fits(shown.at(-1), last)) shown.pop();
      shown.push(last);
    }
    if (shown.every((b, i) => fits(shown[i - 1], b))) break;
    shown = boxes.slice(0, 1);
  }
  return shown.map(({ index, x }) => ({ index, x }));
}

/** The plot of a chart with a y-axis on the left; the height includes the band of the x-axis. */
export interface ChartFrame {
  /** Right end of the axis labels plus their distance: here the grid lines start. */
  left: number;
  top: number;
  height: number;
  /** Baseline of the x-axis labels. */
  labelY: number;
}

export function chartFrame(
  box: { width: number; tick: number; tickLine: number },
  height: number,
  tickWidths: readonly number[],
): ChartFrame {
  const top = Math.ceil(box.tick / 2) + 1;
  const axis = Math.ceil(Math.max(...tickWidths)) + 8;
  return {
    left: Math.min(axis, Math.floor(box.width / 2)),
    top,
    height: Math.max(24, height - top - 6 - Math.ceil(box.tickLine)),
    labelY: height - 4,
  };
}
