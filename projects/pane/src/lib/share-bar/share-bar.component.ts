import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import type { PnChartFormat, PnChartSurface } from '@manni2805/pane/core';
import { chartFormat, chartSeriesClass } from '../chart/chart-format';
import { chartNumber } from '../chart/chart-marks';
import { chartShares } from '../chart/chart-shares';
import { PnI18n } from '../i18n/pn-i18n';

export interface PnShareBarPart {
  label: string;
  value: number;
  /** Neutral grey instead of a series colour, e.g. for “Unassigned”. */
  muted?: boolean;
}

/** More coloured parts than this are summed up as “Other”. */
const COLOURS = 6;

/**
 * Pane `ShareBar`: how a whole splits into a few parts. The list below the bar is legend and table at once.
 * With more than six coloured parts the five largest stay in their order and the rest becomes “Other”.
 * Grey parts (`muted`, then “Other”) come last and use none of the six colours. Display only.
 */
@Component({
  selector: 'pn-share-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'pn-chart pn-share',
    role: 'figure',
    '[class.pn-chart-bg]': "surface() === 'bg'",
    '[attr.aria-label]': 'label()',
  },
  template: `<div class="pn-share-bar" [class.pn-share-bar-empty]="!hasTotal()" aria-hidden="true">
      @for (row of rows(); track $index) {
        @if (row.percent > 0) {
          <span class="pn-share-seg" [class]="row.colour" [style.flex-grow]="row.percent"></span>
        }
      }
    </div>
    @if (rows().length) {
      <ul class="pn-share-list">
        @for (row of rows(); track $index) {
          <li class="pn-share-row">
            <span class="pn-chart-swatch" [class]="row.colour" aria-hidden="true"></span>
            <span class="pn-share-name">{{ row.label }}</span>
            <span class="pn-share-value">{{ row.value }}</span>
            <span class="pn-share-pct">{{ row.share }}</span>
          </li>
        }
      </ul>
    } @else {
      <div class="pn-chart-empty">{{ i18n.texts().noData }}</div>
    }`,
})
export class PnShareBar {
  /** Only parts that together make a whole; they keep their order. */
  readonly parts = input.required<readonly PnShareBarPart[]>();
  readonly label = input.required<string>();
  /** Format of the values; by default a number in the language of the page. */
  readonly format = input<PnChartFormat>();
  readonly surface = input<PnChartSurface>('surface');
  protected readonly i18n = inject(PnI18n);
  private readonly formatted = chartFormat(this.format);

  private readonly shown = computed(() => {
    const parts = this.parts().map((p) => ({
      label: p.label,
      value: Math.max(0, chartNumber(p.value) ?? 0),
      muted: !!p.muted,
    }));
    const muted = parts.filter((p) => p.muted);
    const coloured = parts.filter((p) => !p.muted);
    if (coloured.length <= COLOURS) return [...coloured, ...muted];
    // sort() is stable: of equal parts the earlier one stays
    const largest = new Set([...coloured].sort((a, b) => b.value - a.value).slice(0, COLOURS - 1));
    const rest = coloured.filter((p) => !largest.has(p)).reduce((sum, p) => sum + p.value, 0);
    return [
      ...coloured.filter((p) => largest.has(p)),
      ...muted,
      { label: this.i18n.texts().other, value: rest, muted: true },
    ];
  });
  private readonly total = computed(() => this.shown().reduce((sum, p) => sum + p.value, 0));
  protected readonly hasTotal = computed(() => this.total() > 0);

  protected readonly rows = computed(() => {
    const parts = this.shown();
    const total = this.total();
    const format = this.formatted();
    const percent = new Intl.NumberFormat(this.i18n.locale(), { style: 'percent' });
    const shares = chartShares(parts.map((p) => p.value));
    // the coloured parts come first, so the index is also the place in the colour order
    return parts.map((p, i) => ({
      label: p.label,
      value: format(p.value),
      colour: p.muted ? 'pn-chart-muted' : chartSeriesClass(i),
      percent: total > 0 ? (p.value / total) * 100 : 0,
      share: percent.format((shares[i] ?? 0) / 100),
    }));
  });
}
