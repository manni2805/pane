import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
  model,
  numberAttribute,
} from '@angular/core';
import { PnI18n } from '@manni2805/pane/core';
import { PnIcon } from '@manni2805/pane/icon';

/**
 * Pane `Pagination` below a Table or long result list on desktop: `<pn-pagination [(page)]="page" [count]="12" />`.
 * `page` counts from 1. The first and last page stay visible, “…” marks the gaps, and the number of slots stays the
 * same while paging. Below 600px components.css shows only the arrows with “Page 2 of 12” between them.
 * Leave the pagination out when there is only one page.
 * Markup as `Pagination` in components/bundle.js with `role="navigation"` on the host.
 */
@Component({
  selector: 'pn-pagination',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'pn-page',
    role: 'navigation',
    '[attr.aria-label]': 'label() || texts().pages',
  },
  template: `<button
      type="button"
      class="pn-page-btn pn-page-arrow"
      [attr.aria-label]="texts().previousPage"
      [disabled]="current() <= 1"
      (click)="go(current() - 1)"
    >
      <pn-icon name="chevron-left" [size]="18" />
    </button>
    @for (slot of slots(); track slot) {
      @if (slot > 0) {
        <button
          type="button"
          class="pn-page-btn pn-page-num"
          [attr.aria-label]="texts().page(slot)"
          [attr.aria-current]="slot === current() ? 'page' : null"
          (click)="go(slot)"
        >
          {{ slot }}
        </button>
      } @else {
        <span class="pn-page-gap" aria-hidden="true">…</span>
      }
    }
    <span class="pn-page-status" aria-live="polite">{{ texts().pageOf(current(), pages()) }}</span>
    <button
      type="button"
      class="pn-page-btn pn-page-arrow"
      [attr.aria-label]="texts().nextPage"
      [disabled]="current() >= pages()"
      (click)="go(current() + 1)"
    >
      <pn-icon name="chevron-right" [size]="18" />
    </button>`,
})
export class PnPagination {
  readonly page = model.required<number>();
  /** Number of pages. */
  readonly count = input.required({ transform: numberAttribute });
  /** Neighbours next to the current page; 1 also for `undefined`. */
  readonly siblings = input(1, { transform: (v: unknown) => numberAttribute(v, 1) });
  /** Name of the navigation for screen readers, default “Pages”. */
  readonly label = input<string>();

  protected readonly texts = inject(PnI18n).texts;
  protected readonly pages = computed(() => Math.max(1, Math.floor(this.count()) || 1));
  protected readonly current = computed(() =>
    Math.min(this.pages(), Math.max(1, Math.floor(this.page()) || 1)),
  );
  protected readonly slots = computed(() =>
    pageSlots(this.current(), this.pages(), Math.max(0, Math.floor(this.siblings()))),
  );

  protected go(page: number): void {
    if (page !== this.current()) this.page.set(page);
  }
}

/** Page numbers in the row; -1 and -2 mark the gap at the start and at the end. */
function pageSlots(page: number, count: number, siblings: number): number[] {
  if (count <= siblings * 2 + 5) return range(1, count);
  const from = Math.max(Math.min(page - siblings, count - siblings * 2 - 2), 3);
  const to = Math.min(Math.max(page + siblings, siblings * 2 + 3), count - 2);
  return [1, from > 3 ? -1 : 2, ...range(from, to), to < count - 2 ? -2 : count - 1, count];
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}
