import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import { type PnChartSurface, chartSize } from '../chart/chart-format';
import { chartLinePath, chartNumber, chartRound } from '../chart/chart-marks';

/** Room for the end dot and its ring. */
const PAD = 6;

/**
 * Pane `Sparkline`: the direction next to a number, never alone: `<pn-sparkline [data]="d" label="…, rising" />`.
 * No axes, no tooltip; `label` replaces the picture for screen readers. Values that are not numbers are skipped.
 * The host is `display: contents` so that, as in React, only the `<svg>` counts in the layout.
 */
@Component({
  selector: 'pn-sparkline',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { style: 'display: contents' },
  template: `<svg
    class="pn-spark"
    [class.pn-spark-muted]="muted()"
    [class.pn-chart-bg]="surface() === 'bg'"
    [attr.width]="width()"
    [attr.height]="height()"
    role="img"
    [attr.aria-label]="label()"
    focusable="false"
  >
    @if (area() && marks().line) {
      <path class="pn-spark-area" [attr.d]="marks().area" />
    }
    @if (marks().line) {
      <path class="pn-spark-line" [attr.d]="marks().line" />
    }
    @if (marks().dot; as dot) {
      <circle class="pn-spark-dot" [attr.cx]="dot.x" [attr.cy]="dot.y" r="5" />
    }
  </svg>`,
})
export class PnSparkline {
  /** Numbers in chronological order. */
  readonly data = input.required<readonly (number | null)[]>();
  /** A sentence that names the direction, e.g. “Revenue over the last twelve months, rising”. */
  readonly label = input.required<string>();
  readonly width = input(96, { transform: chartSize(96) });
  readonly height = input(32, { transform: chartSize(32) });
  /** Light area under the line, only for quantities that start at zero. */
  readonly area = input(false, { transform: booleanAttribute });
  /** Neutral line for numbers that are not supposed to move. */
  readonly muted = input(false, { transform: booleanAttribute });
  readonly surface = input<PnChartSurface>('surface');

  protected readonly marks = computed(() => {
    const values = this.data().filter((v): v is number => chartNumber(v) !== null);
    const height = this.height();
    const from = 1;
    const to = this.width() - PAD;
    const low = Math.min(...values);
    const high = Math.max(...values);
    const xs = values.map((_, i) =>
      values.length > 1 ? from + (i * (to - from)) / (values.length - 1) : to,
    );
    const ys = values.map((v) =>
      high > low ? PAD + ((high - v) / (high - low)) * (height - 2 * PAD) : height / 2,
    );
    const line = values.length > 1 ? chartLinePath(xs, ys) : '';
    const x = xs.at(-1);
    const y = ys.at(-1);
    return {
      line,
      area: `${line}L${to} ${height}L${from} ${height}Z`,
      dot: x === undefined || y === undefined ? null : { x: chartRound(x), y: chartRound(y) },
    };
  });
}
