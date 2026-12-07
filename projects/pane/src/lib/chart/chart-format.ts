import { type Signal, computed, inject, numberAttribute } from '@angular/core';
import { PnI18n } from '../i18n/pn-i18n';

export type PnChartFormat = (value: number) => string;

/** What the chart sits on: the gaps between fills and the ring around dots wear this colour. */
export type PnChartSurface = 'surface' | 'bg';

/** The consumer's `format`, otherwise numbers in the language of the page (`de-DE` / `en-GB`). */
export function chartFormat(format: Signal<PnChartFormat | undefined>): Signal<PnChartFormat> {
  const i18n = inject(PnI18n);
  return computed(() => {
    const given = format();
    // only the value: as a callback of map() the format would also get the index
    if (given) return (value) => given(value);
    const numbers = new Intl.NumberFormat(i18n.locale());
    return (value) => numbers.format(value);
  });
}

/** data-1 … data-6 in fixed order: the colour follows the series, not its rank. */
export function chartSeriesClass(index: number): string {
  return `pn-chart-s${index + 1}`;
}

/** Transform of a size input in pixels: without a usable number the default applies. */
export function chartSize(fallback: number): (value: unknown) => number {
  return (value) => {
    const size = numberAttribute(value, fallback);
    return size > 0 ? size : fallback;
  };
}
