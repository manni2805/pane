import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  input,
} from '@angular/core';
import { PnI18n } from '@manni2805/pane/core';
import type { PnChartFormat } from '@manni2805/pane/core';
import { chartSeriesClass } from './chart-format';

/**
 * Internal: legend of a chart, always there from two series on; `lines` mirrors the mark of a LineChart.
 * It sits below the chart (component docs), so its distance is above it, not below as in components.css.
 */
@Component({
  selector: 'ul[pn-chart-legend]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'pn-chart-legend',
    '[class.pn-chart-legend-line]': 'lines()',
  },
  template: `@for (name of names(); track $index) {
    <li class="pn-chart-legend-item">
      <span class="pn-chart-swatch" [class]="colour($index)" aria-hidden="true"></span>
      <span class="pn-chart-legend-name">{{ name }}</span>
    </li>
  }`,
})
export class PnChartLegend {
  readonly names = input.required<readonly string[]>();
  readonly lines = input(false, { transform: booleanAttribute });
  protected readonly colour = chartSeriesClass;
}

export interface ChartTipRow {
  value: string;
  name: string;
  /** Colour class of the key; a total has none. */
  colour?: string;
}

/** Internal: the readout, an inverted bubble with the value first. Screen readers get the live text instead. */
@Component({
  selector: 'div[pn-chart-tip]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'pn-chart-tip', 'aria-hidden': 'true' },
  template: `<span class="pn-chart-tip-title">{{ heading() }}</span>
    @for (row of rows(); track $index) {
      <span class="pn-chart-tip-value">{{ row.value }}</span>
      <span class="pn-chart-tip-name">
        @if (row.colour) {
          <span class="pn-chart-tip-key" [class]="row.colour"></span>
        }
        <span class="pn-chart-tip-label">{{ row.name }}</span>
      </span>
    }`,
})
export class PnChartTip {
  readonly heading = input.required<string>();
  readonly rows = input.required<readonly ChartTipRow[]>();
}

/** Puts the readout beside the mark; it flips to the other side or moves inward to stay inside the plot. */
export function placeChartTip(
  tip: HTMLElement,
  width: number,
  mark: { from: number; to: number; y: number; bottom: number },
): void {
  const gap = 8;
  const tipWidth = tip.offsetWidth;
  let left = mark.to + gap;
  if (left + tipWidth > width) left = mark.from - gap - tipWidth;
  if (left < 0) {
    left = Math.max(0, Math.min(width - tipWidth, (mark.from + mark.to - tipWidth) / 2));
  }
  const top = Math.max(0, Math.min(mark.y, mark.bottom - tip.offsetHeight));
  tip.style.left = `${Math.round(left)}px`;
  tip.style.top = `${Math.round(top)}px`;
}

/** Internal: every value of the chart as a table for screen readers. */
@Component({
  selector: 'div[pn-chart-table]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'pn-chart-sr' },
  template: `<table class="pn-chart-table">
    <caption>
      {{
        caption()
      }}
    </caption>
    <thead>
      <tr>
        <td></td>
        @for (s of series(); track $index) {
          <th scope="col">{{ s.name }}</th>
        }
      </tr>
    </thead>
    <tbody>
      @for (category of categories(); track $index; let i = $index) {
        <tr>
          <th scope="row">{{ category }}</th>
          @for (s of series(); track $index) {
            <td>{{ text(s.values[i]) }}</td>
          }
        </tr>
      }
    </tbody>
  </table>`,
})
export class PnChartTable {
  readonly caption = input.required<string>();
  readonly categories = input.required<readonly string[]>();
  readonly series =
    input.required<readonly { name: string; values: readonly (number | null)[] }[]>();
  readonly format = input.required<PnChartFormat>();
  private readonly i18n = inject(PnI18n);

  protected text(value: number | null | undefined): string {
    return value === null || value === undefined ? this.i18n.texts().noValue : this.format()(value);
  }
}
