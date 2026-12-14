import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import { PnI18n } from '@manni2805/pane/core';
import { glassClass } from '@manni2805/pane/internal/util';

/**
 * Pane `PageDots`, the page indicator of an image sequence: `<pn-page-dots [count]="4" [current]="page()" />`.
 * `current` counts from 0. Display only: the app does the paging. `glass` is for dots over an image.
 */
@Component({
  selector: 'pn-page-dots',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { '[class]': 'classes()', role: 'img', '[attr.aria-label]': 'name()' },
  template: `@for (page of pages(); track page) {
    <span class="pn-dot" [class.pn-dot-on]="page === current()"></span>
  }`,
})
export class PnPageDots {
  readonly count = input.required({ transform: numberAttribute });
  /** The current page, counted from 0. */
  readonly current = input.required({ transform: numberAttribute });
  readonly glass = input(false, { transform: booleanAttribute });
  /** Replaces “Page 2 of 4” for screen readers. */
  readonly label = input<string>();

  private readonly i18n = inject(PnI18n);
  protected readonly pages = computed(() =>
    Array.from({ length: Math.max(0, this.count() || 0) }, (_, i) => i),
  );
  protected readonly name = computed(
    () => this.label() || this.i18n.texts().pageOf(this.current() + 1, this.count()),
  );
  protected readonly classes = computed(() =>
    this.glass() ? `pn-dots ${glassClass('thin')}` : 'pn-dots',
  );
}
