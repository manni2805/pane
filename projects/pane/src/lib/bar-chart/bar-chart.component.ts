import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
  viewChild,
} from '@angular/core';
import { chartFit, chartFrame, chartThin, chartTicks, chartWhole } from '../chart/chart-axis';
import { chartBox } from '../chart/chart-box';
import type { PnChartFormat, PnChartSurface } from '@manni2805/pane/core';
import { chartFormat, chartSeriesClass, chartSize } from '../chart/chart-format';
import { chartNumber, chartRound } from '../chart/chart-marks';
import {
  type ChartTipRow,
  PnChartLegend,
  PnChartTable,
  PnChartTip,
  placeChartTip,
} from '../chart/chart-parts';
import { ChartReadout, PnChartPlot } from '../chart/chart-readout';
import { PnI18n } from '../i18n/pn-i18n';

export interface PnBarChartSeries {
  name: string;
  values: readonly number[];
}

const MAX_SERIES = 6;
const MAX_BAR = 24;

/** A column: rounded at the data end, square at the baseline. */
function barPath(x: number, y: number, width: number, height: number, radius: number): string {
  const r = Math.max(0, Math.min(radius, width / 2, height));
  const right = x + width;
  const base = y + height;
  return (
    `M${x} ${base}V${y + r}Q${x} ${y} ${x + r} ${y}` +
    `H${right - r}Q${right} ${y} ${right} ${y + r}V${base}Z`
  );
}

/**
 * Pane `BarChart`: compares quantities. Columns, stacked from two series on, or with `horizontal` ranked rows for
 * one series. The axis starts at zero; negative and missing values count as 0. Pointing, tapping and the arrow keys
 * read a category, Escape closes the readout; screen readers get every value as a table.
 * Drawn as SVG in real pixels, as `BarChart` in components/bundle.js.
 */
@Component({
  selector: 'pn-bar-chart',
  standalone: true,
  imports: [PnChartLegend, PnChartPlot, PnChartTable, PnChartTip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'pn-chart pn-barchart',
    role: 'figure',
    '[class.pn-barchart-h]': 'horizontal()',
    '[class.pn-chart-bg]': "surface() === 'bg'",
    '[attr.aria-label]': 'label()',
  },
  template: `<div
      [pnChartPlot]="readout"
      [style.height.px]="horizontal() && !empty() ? null : height()"
    >
      @if (empty()) {
        <div class="pn-chart-empty">{{ i18n.texts().noData }}</div>
      } @else if (columns(); as c) {
        <svg [attr.width]="c.width" [attr.height]="height()" aria-hidden="true" focusable="false">
          @for (t of c.ticks; track $index) {
            <g>
              <line
                class="pn-chart-grid"
                [attr.x1]="c.left"
                [attr.x2]="c.width"
                [attr.y1]="t.y"
                [attr.y2]="t.y"
              />
              <text
                class="pn-chart-tick"
                [attr.x]="c.left - 8"
                [attr.y]="t.y"
                dy="0.35em"
                text-anchor="end"
              >
                {{ t.text }}
              </text>
            </g>
          }
          @for (column of c.columns; track $index) {
            <g class="pn-barchart-col" [class.pn-barchart-dim]="dimmed($index)">
              @if (column.gap) {
                <path class="pn-barchart-gap" [attr.d]="column.gap" />
              }
              @for (segment of column.segments; track segment.colour) {
                <path class="pn-barchart-seg" [class]="segment.colour" [attr.d]="segment.path" />
              }
            </g>
          }
          @for (l of c.labels; track $index) {
            <text class="pn-chart-tick" [attr.x]="l.x" [attr.y]="c.labelY" text-anchor="middle">
              {{ l.text }}
            </text>
          }
        </svg>
      } @else if (ranking(); as r) {
        <div class="pn-barchart-rows" aria-hidden="true">
          @for (row of r.rows; track $index) {
            <div class="pn-barchart-row" [class.pn-barchart-dim]="dimmed($index)">
              <span class="pn-barchart-name" [style.width.px]="r.nameWidth">{{ row.name }}</span>
              <span class="pn-barchart-track">
                @if (row.width) {
                  <span
                    class="pn-barchart-hbar"
                    [class]="row.colour"
                    [style.width]="row.width"
                  ></span>
                }
                <span class="pn-barchart-value">{{ row.value }}</span>
              </span>
            </div>
          }
        </div>
      }
      @if (readout.index() >= 0) {
        <div pn-chart-tip [heading]="names()[readout.index()]!" [rows]="values()"></div>
      }
    </div>
    @if (!empty()) {
      @if (stacked()) {
        <ul pn-chart-legend [names]="seriesNames()"></ul>
      }
      <div
        pn-chart-table
        [caption]="label()"
        [categories]="names()"
        [series]="shown()"
        [format]="formatted()"
      ></div>
      <div class="pn-chart-sr" aria-live="polite">{{ announcement() }}</div>
    }`,
})
export class PnBarChart {
  readonly categories = input.required<readonly string[]>();
  /** One to six series; with `horizontal` only the first one counts. */
  readonly series = input.required<readonly PnBarChartSeries[]>();
  readonly label = input.required<string>();
  /** Format of the values; by default a number in the language of the page. */
  readonly format = input<PnChartFormat>();
  /** Height in pixels including the x-axis; a ranking is as high as its rows. */
  readonly height = input(220, { transform: chartSize(220) });
  /** Ranking with long names. The order stays as supplied: sort descending. */
  readonly horizontal = input(false, { transform: booleanAttribute });
  /** Index of the category to emphasise, all others are grey; only for one series. */
  readonly highlight = input<number, unknown>(-1, { transform: (v) => numberAttribute(v, -1) });
  readonly surface = input<PnChartSurface>('surface');

  protected readonly i18n = inject(PnI18n);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly tip = viewChild(PnChartTip, { read: ElementRef<HTMLElement> });
  private readonly box = chartBox();
  protected readonly formatted = chartFormat(this.format);

  protected readonly names = computed(() => this.categories().map(String));
  protected readonly shown = computed(() =>
    this.series()
      .slice(0, this.horizontal() ? 1 : MAX_SERIES)
      .map((s) => ({
        name: s.name,
        values: this.names().map((_, i) => Math.max(0, chartNumber(s.values[i]) ?? 0)),
      })),
  );
  protected readonly seriesNames = computed(() => this.shown().map((s) => s.name));
  protected readonly stacked = computed(() => this.shown().length > 1);
  protected readonly empty = computed(() => !this.names().length || !this.shown().length);
  private readonly totals = computed(() =>
    this.names().map((_, i) => this.shown().reduce((sum, s) => sum + (s.values[i] ?? 0), 0)),
  );

  protected readonly readout = new ChartReadout(
    computed(() => (this.empty() ? 0 : this.names().length)),
    (e, plot) => this.pick(e, plot),
    this.horizontal,
  );

  protected readonly columns = computed(() => {
    const box = this.box();
    if (this.empty() || this.horizontal() || !box.width) return null;
    const names = this.names();
    const totals = this.totals();
    const ticks = chartTicks(0, Math.max(...totals), chartWhole(totals));
    const top = ticks.at(-1) ?? 1;
    const tickTexts = ticks.map(this.formatted());
    const labelWidth = (text: string) => box.textWidth(text, box.tick, 500);
    const frame = chartFrame(
      box,
      this.height(),
      tickTexts.map((t) => box.textWidth(t, box.tick, 500, true)),
    );
    const { left, labelY } = frame;
    const base = frame.top + frame.height;
    const plotWidth = Math.max(0, box.width - left);
    const slot = plotWidth / names.length;
    const barWidth = Math.max(1, Math.min(MAX_BAR, Math.floor(slot * 0.6)));
    const y = (value: number) => Math.round(base - (value / top) * frame.height);

    const columns = names.map((_, i) => {
      const x = Math.round(left + slot * i + (slot - barWidth) / 2);
      const total = totals[i] ?? 0;
      const last = this.shown()
        .map((s) => (s.values[i] ?? 0) > 0)
        .lastIndexOf(true);
      const segments: { colour: string; path: string }[] = [];
      let sum = 0;
      this.shown().forEach((s, j) => {
        const value = s.values[i] ?? 0;
        if (value <= 0) return;
        const bottom = y(sum);
        sum += value;
        // 2px of surface to the segment above, but every value stays visible
        const upper = Math.min(y(sum) + (j === last ? 0 : 2), bottom - 1);
        const path = barPath(x, upper, barWidth, bottom - upper, j === last ? 4 : 0);
        segments.push({ colour: this.colour(i, j), path });
      });
      // the gaps wear the surface colour, so no grid line shows through a stack
      const gap =
        this.stacked() && total > 0 ? barPath(x, y(total), barWidth, base - y(total), 4) : '';
      return { x, y: y(total), gap, segments };
    });

    // a label keeps about nine characters; in a narrower slot only every n-th column is named
    const widths = names.map(labelWidth);
    const cap = Math.min(Math.max(...widths), Math.max(slot - 8, 5 * box.tick), plotWidth);
    const labels = chartThin(
      names.map((_, i) => left + slot * (i + 0.5)),
      widths.map((w) => Math.min(w, cap)),
      left - 6,
      box.width,
      false,
    ).map((l) => ({ x: chartRound(l.x), text: chartFit(names[l.index] ?? '', cap, labelWidth) }));

    return {
      width: box.width,
      left,
      labelY,
      base,
      slot,
      barWidth,
      ticks: ticks.map((t, i) => ({ y: y(t) + 0.5, text: tickTexts[i] })),
      columns,
      labels,
    };
  });

  /** One column for the names, one for the values, the bars on a common baseline between them. */
  protected readonly ranking = computed(() => {
    const box = this.box();
    const values = this.shown()[0]?.values;
    if (this.empty() || !this.horizontal() || !box.width || !values) return null;
    const names = this.names();
    const max = Math.max(...values);
    const texts = values.map(this.formatted());
    const widest = (list: string[], size: number, weight: number, tabular: boolean) =>
      Math.ceil(Math.max(...list.map((t) => box.textWidth(t, size * box.scale, weight, tabular))));
    const valueWidth = widest(texts, 13, 500, true) + 10;
    return {
      width: box.width,
      nameWidth: Math.min(Math.floor(box.width * 0.4), widest(names, 15, 400, false) + 12),
      rows: names.map((name, i) => {
        const value = values[i] ?? 0;
        const share = value > 0 ? (value / max).toFixed(4) : '';
        return {
          name,
          value: texts[i],
          colour: this.colour(i, 0),
          width: share && `calc((100% - ${valueWidth}px) * ${share})`,
        };
      }),
    };
  });

  protected readonly values = computed<ChartTipRow[]>(() => {
    const at = this.readout.index();
    const format = this.formatted();
    const rows: ChartTipRow[] = this.shown().map((s, j) => ({
      value: format(s.values[at] ?? 0),
      name: s.name,
      colour: this.colour(at, j),
    }));
    if (this.stacked()) {
      rows.push({ value: format(this.totals()[at] ?? 0), name: this.i18n.texts().total });
    }
    return rows;
  });

  protected readonly announcement = computed(() => {
    if (!this.readout.announced()) return '';
    const values = this.values().map((r) => `${r.name} ${r.value}`);
    return `${this.names()[this.readout.index()]}: ${values.join(', ')}`;
  });

  constructor() {
    afterRenderEffect(() => {
      const tip = this.tip()?.nativeElement;
      const at = this.readout.index();
      this.values();
      if (!tip || at < 0) return;
      const columns = this.columns();
      const column = columns?.columns[at];
      if (columns && column) {
        placeChartTip(tip, columns.width, {
          from: column.x,
          to: column.x + columns.barWidth,
          y: column.y,
          bottom: columns.base,
        });
        return;
      }
      const ranking = this.ranking();
      const row = this.rowElements()[at];
      if (!ranking || !row) return;
      // above the row, below it when there is no room
      const above = row.offsetTop - tip.offsetHeight - 4;
      const left = Math.max(0, Math.min(ranking.nameWidth, ranking.width - tip.offsetWidth));
      tip.style.left = `${Math.round(left)}px`;
      tip.style.top = `${Math.round(above >= 0 ? above : row.offsetTop + row.offsetHeight + 4)}px`;
    });
  }

  /** The active category stands out because the others step back. */
  protected dimmed(index: number): boolean {
    const at = this.readout.index();
    return at >= 0 && at !== index;
  }

  private colour(category: number, series: number): string {
    if (this.stacked()) return chartSeriesClass(series);
    const at = this.highlight();
    const highlighted = at >= 0 && at < this.names().length;
    return highlighted && category !== at ? 'pn-chart-muted' : chartSeriesClass(0);
  }

  private rowElements(): HTMLElement[] {
    return Array.from(this.host.querySelectorAll<HTMLElement>('.pn-barchart-row'));
  }

  /** The whole slot or row is the hit target, not only the painted bar. */
  private pick(e: PointerEvent, plot: HTMLElement): number {
    if (this.horizontal()) {
      const distances = this.rowElements().map((row) => {
        const { top, height } = row.getBoundingClientRect();
        return Math.abs(e.clientY - (top + height / 2));
      });
      return distances.indexOf(Math.min(...distances));
    }
    const columns = this.columns();
    if (!columns?.slot) return -1;
    const x = e.clientX - plot.getBoundingClientRect().left - columns.left;
    return Math.max(0, Math.min(this.names().length - 1, Math.floor(x / columns.slot)));
  }
}
