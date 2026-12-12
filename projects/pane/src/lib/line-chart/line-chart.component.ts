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
  viewChild,
} from '@angular/core';
import { chartFit, chartFrame, chartThin, chartTicks, chartWhole } from '../chart/chart-axis';
import { chartBox } from '../chart/chart-box';
import type { PnChartFormat, PnChartSurface } from '@manni2805/pane/core';
import { chartFormat, chartSeriesClass, chartSize } from '../chart/chart-format';
import { chartLinePath, chartNumber, chartRound } from '../chart/chart-marks';
import {
  type ChartTipRow,
  PnChartLegend,
  PnChartTable,
  PnChartTip,
  placeChartTip,
} from '../chart/chart-parts';
import { ChartReadout, PnChartPlot } from '../chart/chart-readout';
import { PnI18n } from '../i18n/pn-i18n';

export interface PnLineChartSeries {
  name: string;
  /** `null` for a missing value: the line is interrupted there. */
  values: readonly (number | null)[];
}

const MAX_SERIES = 6;

/** The unbroken runs of a series as [first, end) pairs. */
function runs(values: readonly (number | null)[]): [number, number][] {
  const found: [number, number][] = [];
  let from = -1;
  for (let i = 0; i <= values.length; i++) {
    const missing = i === values.length || values[i] === null;
    if (!missing && from < 0) from = i;
    if (missing && from >= 0) {
      found.push([from, i]);
      from = -1;
    }
  }
  return found;
}

/**
 * Pane `LineChart`: a trend over time with one to six lines on one axis that contains zero. Missing values interrupt
 * the line, nothing is estimated. Pointing, tapping and the arrow keys put a line on a point in time and show all
 * values there, Escape closes the readout; screen readers get every value as a table.
 * Drawn as SVG in real pixels, as `LineChart` in components/bundle.js.
 */
@Component({
  selector: 'pn-line-chart',
  standalone: true,
  imports: [PnChartLegend, PnChartPlot, PnChartTable, PnChartTip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'pn-chart pn-linechart',
    role: 'figure',
    '[class.pn-chart-bg]': "surface() === 'bg'",
    '[attr.aria-label]': 'label()',
  },
  template: `<div [pnChartPlot]="readout" [style.height.px]="height()">
      @if (empty()) {
        <div class="pn-chart-empty">{{ i18n.texts().noData }}</div>
      } @else if (plot(); as p) {
        <svg [attr.width]="p.width" [attr.height]="height()" aria-hidden="true" focusable="false">
          @for (t of p.ticks; track $index) {
            <g>
              <line
                class="pn-chart-grid"
                [attr.x1]="p.left"
                [attr.x2]="p.width"
                [attr.y1]="t.y"
                [attr.y2]="t.y"
              />
              <text
                class="pn-chart-tick"
                [attr.x]="p.left - 8"
                [attr.y]="t.y"
                dy="0.35em"
                text-anchor="end"
              >
                {{ t.text }}
              </text>
            </g>
          }
          @for (l of p.lines; track l.colour) {
            <g [class]="l.colour">
              @for (d of l.areas; track $index) {
                <path class="pn-linechart-area" [attr.d]="d" />
              }
              <path class="pn-linechart-line" [attr.d]="l.path" />
              @for (point of l.lone; track $index) {
                <circle class="pn-linechart-point" [attr.cx]="point.x" [attr.cy]="point.y" r="3" />
              }
            </g>
          }
          <!-- after all lines, so that the surface ring of a dot stays whole where lines cross -->
          @for (l of p.lines; track l.colour) {
            @if (l.end; as end) {
              <circle
                class="pn-linechart-dot"
                [class]="l.colour"
                [attr.cx]="end.x"
                [attr.cy]="end.y"
                r="5"
              />
            }
          }
          @if (cross(); as c) {
            <g class="pn-linechart-active">
              <line
                class="pn-linechart-cross"
                [attr.x1]="c.x"
                [attr.x2]="c.x"
                [attr.y1]="p.top"
                [attr.y2]="p.bottom"
              />
              @for (dot of c.dots; track dot.colour) {
                <circle
                  class="pn-linechart-dot"
                  [class]="dot.colour"
                  [attr.cx]="dot.x"
                  [attr.cy]="dot.y"
                  r="5"
                />
              }
            </g>
          }
          @for (l of p.labels; track $index) {
            <text class="pn-chart-tick" [attr.x]="l.x" [attr.y]="p.labelY" text-anchor="middle">
              {{ l.text }}
            </text>
          }
        </svg>
      }
      @if (readout.index() >= 0) {
        <div pn-chart-tip [heading]="names()[readout.index()]!" [rows]="values()"></div>
      }
    </div>
    @if (!empty()) {
      @if (shown().length > 1) {
        <ul pn-chart-legend lines [names]="seriesNames()"></ul>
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
export class PnLineChart {
  /** Points in time, in order. */
  readonly categories = input.required<readonly string[]>();
  /** One to six series; from four lines on several small charts are easier to read. */
  readonly series = input.required<readonly PnLineChartSeries[]>();
  readonly label = input.required<string>();
  /** Format of the values; by default a number in the language of the page. */
  readonly format = input<PnChartFormat>();
  /** Height in pixels including the x-axis. */
  readonly height = input(220, { transform: chartSize(220) });
  /** Light area under a single series, only for quantities that start at zero. */
  readonly area = input(false, { transform: booleanAttribute });
  readonly surface = input<PnChartSurface>('surface');

  protected readonly i18n = inject(PnI18n);
  private readonly tip = viewChild(PnChartTip, { read: ElementRef<HTMLElement> });
  private readonly box = chartBox();
  protected readonly formatted = chartFormat(this.format);

  protected readonly names = computed(() => this.categories().map(String));
  protected readonly shown = computed(() =>
    this.series()
      .slice(0, MAX_SERIES)
      .map((s) => ({
        name: s.name,
        values: this.names().map((_, i) => chartNumber(s.values[i])),
      })),
  );
  protected readonly seriesNames = computed(() => this.shown().map((s) => s.name));
  protected readonly empty = computed(() => !this.names().length || !this.shown().length);

  protected readonly readout = new ChartReadout(
    computed(() => (this.empty() ? 0 : this.names().length)),
    (e, plot) => this.pick(e, plot),
  );

  protected readonly plot = computed(() => {
    const box = this.box();
    if (this.empty() || !box.width) return null;
    const names = this.names();
    const all = this.shown().flatMap((s) => s.values.filter((v) => v !== null));
    const ticks = chartTicks(Math.min(0, ...all), Math.max(0, ...all), chartWhole(all));
    const low = ticks[0] ?? 0;
    const high = ticks.at(-1) ?? 1;
    const tickTexts = ticks.map(this.formatted());
    const labelWidth = (text: string) => box.textWidth(text, box.tick, 500);
    const { left, top, height, labelY } = chartFrame(
      box,
      this.height(),
      tickTexts.map((t) => box.textWidth(t, box.tick, 500, true)),
    );
    const from = left + 6;
    const to = Math.max(from, box.width - 8); // room for the end dot and its ring
    const step = names.length > 1 ? (to - from) / (names.length - 1) : 0;
    const xs = names.map((_, i) => (names.length > 1 ? from + i * step : (from + to) / 2));
    const y = (value: number) => top + height - ((value - low) / (high - low)) * height;
    const zero = chartRound(y(0));
    const area = this.area() && this.shown().length === 1;

    const lines = this.shown().map((s, j) => {
      const ys = s.values.map((v) => (v === null ? null : y(v)));
      const points = xs.map((x, i) => {
        const at = ys[i] ?? null;
        return at === null ? null : { x: chartRound(x), y: chartRound(at) };
      });
      const parts = runs(ys);
      return {
        colour: chartSeriesClass(j),
        path: chartLinePath(xs, ys),
        // one closed shape down to the zero line per unbroken run
        areas: parts
          .filter(([a, b]) => area && b - a > 1)
          .map(
            ([a, b]) =>
              `${chartLinePath(xs.slice(a, b), ys.slice(a, b))}` +
              `L${chartRound(xs[b - 1] ?? 0)} ${zero}L${chartRound(xs[a] ?? 0)} ${zero}Z`,
          ),
        // a value between two gaps has no line to sit on; the last value has the end dot
        lone: parts
          .slice(0, -1)
          .filter(([a, b]) => b - a === 1)
          .flatMap(([a]) => points[a] ?? []),
        points,
        end: points.filter((p) => p !== null).at(-1) ?? null,
      };
    });

    const cap = Math.max(0, (box.width - left) / 2 - 4);
    const widths = names.map((n) => Math.min(labelWidth(n), cap));
    const labels = chartThin(xs, widths, left - 6, box.width, true).map((l) => ({
      x: chartRound(l.x),
      text: chartFit(names[l.index] ?? '', cap, labelWidth),
    }));

    return {
      width: box.width,
      left,
      top,
      bottom: top + height,
      labelY,
      from,
      step,
      xs,
      ticks: ticks.map((t, i) => ({ y: Math.round(y(t)) + 0.5, text: tickTexts[i] })),
      lines,
      labels,
    };
  });

  protected readonly cross = computed(() => {
    const plot = this.plot();
    const at = this.readout.index();
    const x = plot?.xs[at];
    if (!plot || x === undefined) return null;
    const dots = plot.lines.flatMap((l) => {
      const point = l.points[at];
      return point ? [{ ...point, colour: l.colour }] : [];
    });
    return { x: Math.round(x) + 0.5, dots };
  });

  protected readonly values = computed(() => this.valuesAt('–'));

  protected readonly announcement = computed(() => {
    if (!this.readout.announced()) return '';
    const values = this.valuesAt(this.i18n.texts().noValue).map((r) => `${r.name} ${r.value}`);
    return `${this.names()[this.readout.index()]}: ${values.join(', ')}`;
  });

  constructor() {
    afterRenderEffect(() => {
      const tip = this.tip()?.nativeElement;
      const plot = this.plot();
      const x = plot?.xs[this.readout.index()];
      this.values();
      if (!tip || !plot || x === undefined) return;
      placeChartTip(tip, plot.width, { from: x, to: x, y: plot.top, bottom: plot.bottom });
    });
  }

  private valuesAt(missing: string): ChartTipRow[] {
    const at = this.readout.index();
    const format = this.formatted();
    return this.shown().map((s, j) => {
      const value = s.values[at] ?? null;
      return {
        value: value === null ? missing : format(value),
        name: s.name,
        colour: chartSeriesClass(j),
      };
    });
  }

  /** The pointer aims at a point in time, never at a 2px line. */
  private pick(e: PointerEvent, element: HTMLElement): number {
    const plot = this.plot();
    if (!plot) return -1;
    if (!plot.step) return 0;
    const x = e.clientX - element.getBoundingClientRect().left - plot.from;
    return Math.max(0, Math.min(this.names().length - 1, Math.round(x / plot.step)));
  }
}
