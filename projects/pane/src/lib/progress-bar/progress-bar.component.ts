import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
  numberAttribute,
} from '@angular/core';
import { numberOr } from '@manni2805/pane/internal/util';

/** A missing or unusable value means “not measurable”; `0` is a value. */
function optionalNumber(value: unknown): number | undefined {
  const number = numberAttribute(value);
  return Number.isNaN(number) ? undefined : number;
}

/**
 * Pane `ProgressBar` for a known share: `<pn-progress-bar label="Upload" [value]="3" [max]="5" />`.
 * Without `value` it is indeterminate. Show the share as text next to it as well; an exceeded budget gets
 * a `Badge` next to the bar, which stays full.
 */
@Component({
  selector: 'pn-progress-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'pn-progress',
    '[class.pn-progress-ind]': 'current() === undefined',
    role: 'progressbar',
    '[attr.aria-label]': 'label()',
    'aria-valuemin': '0',
    '[attr.aria-valuemax]': 'current() === undefined ? null : max()',
    '[attr.aria-valuenow]': 'current()',
  },
  template: '<span class="pn-progress-fill" [style.width.%]="percent()"></span>',
})
export class PnProgressBar {
  /** Accessible name. */
  readonly label = input.required<string>();
  readonly value = input(undefined, { transform: optionalNumber });
  readonly max = input(1, { transform: numberOr(1) });

  /** The value within 0 and `max`, as ARIA asks for. */
  protected readonly current = computed(() => {
    const value = this.value();
    return value === undefined ? undefined : Math.min(this.max(), Math.max(0, value));
  });
  protected readonly percent = computed(() => {
    const current = this.current();
    return current === undefined ? null : (current / this.max()) * 100;
  });
}
