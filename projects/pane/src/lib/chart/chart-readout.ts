import {
  Directive,
  ElementRef,
  type Signal,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { PnI18n } from '@manni2805/pane/core';

/** The one active category of a chart, for pointer, touch and arrow keys. */
export class ChartReadout {
  private readonly state = signal({ index: -1, keyboard: false });
  /** Index of the active category, -1 without one. */
  readonly index = computed(() => {
    const { index } = this.state();
    return index < this.count() ? index : -1;
  });
  /** Only the keyboard is announced; a pointer would talk all the time. */
  readonly announced = computed(() => this.state().keyboard && this.index() >= 0);

  constructor(
    /** Number of categories; 0 for an empty chart, which then cannot be focused. */
    readonly count: Signal<number>,
    /** The category under the pointer, -1 without one. */
    readonly pick: (e: PointerEvent, plot: HTMLElement) => number,
    /** Categories are rows: up and down work as well. */
    readonly rows: () => boolean = () => false,
  ) {}

  set(index: number, keyboard = false): void {
    this.state.set({ index, keyboard });
  }

  /** The category a key leads to, `null` when the key is not for the chart. */
  target(key: string): number | null {
    const current = this.index();
    const last = this.count() - 1;
    if (last < 0) return null;
    switch (key) {
      case 'ArrowDown':
      case 'ArrowRight':
        if (key === 'ArrowDown' && !this.rows()) return null;
        return current < 0 ? 0 : Math.min(last, current + 1);
      case 'ArrowUp':
      case 'ArrowLeft':
        if (key === 'ArrowUp' && !this.rows()) return null;
        return current < 0 ? last : Math.max(0, current - 1);
      case 'Home':
        return 0;
      case 'End':
        return last;
      case 'Escape':
        return current < 0 ? null : -1;
      default:
        return null;
    }
  }
}

/**
 * Internal: the plot area of a chart. Pointing, tapping and the arrow keys move the active category of the
 * `ChartReadout`; Escape, leaving, losing focus and a tap outside clear it.
 */
@Directive({
  selector: '[pnChartPlot]',
  host: {
    class: 'pn-chart-plot',
    '[attr.tabindex]': 'empty() ? null : 0',
    '[attr.role]': "empty() ? null : 'group'",
    '[attr.aria-label]': 'empty() ? null : keys()',
    '(pointermove)': 'point($event)',
    '(pointerdown)': 'point($event)',
    '(pointerleave)': 'leave($event)',
    '(blur)': 'pnChartPlot().set(-1)',
    '(keydown)': 'key($event)',
  },
})
export class PnChartPlot {
  readonly pnChartPlot = input.required<ChartReadout>();
  private readonly plot = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly texts = inject(PnI18n).texts;
  protected readonly empty = computed(() => this.pnChartPlot().count() === 0);
  protected readonly keys = computed(() =>
    this.pnChartPlot().rows() ? this.texts().chartKeysVertical : this.texts().chartKeysHorizontal,
  );

  constructor() {
    const doc = inject(DOCUMENT);
    const open = computed(() => this.pnChartPlot().index() >= 0);
    // Touch: the readout stays after the finger lifts, a tap outside removes it.
    effect((onCleanup) => {
      if (!open()) return;
      const away = (e: PointerEvent) => {
        if (!this.plot.contains(e.target as Node)) this.pnChartPlot().set(-1);
      };
      doc.addEventListener('pointerdown', away);
      onCleanup(() => doc.removeEventListener('pointerdown', away));
    });
  }

  protected point(e: PointerEvent): void {
    if (this.empty()) return;
    this.pnChartPlot().set(this.pnChartPlot().pick(e, this.plot));
  }

  protected leave(e: PointerEvent): void {
    if (e.pointerType !== 'touch') this.pnChartPlot().set(-1);
  }

  protected key(e: KeyboardEvent): void {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const target = this.pnChartPlot().target(e.key);
    if (target === null) return;
    e.preventDefault();
    e.stopPropagation(); // Escape clears the readout first; a Sheet around the chart stays open
    this.pnChartPlot().set(target, true);
  }
}
