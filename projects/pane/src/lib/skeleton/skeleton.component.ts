import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';

/** A number, also as an attribute string, is a length in pixels; everything else is a CSS length. */
function cssLength(value: number | string | undefined): string | null {
  if (value === undefined || value === '') return null;
  return Number.isNaN(Number(value)) ? String(value) : `${value}px`;
}

/**
 * Pane `Skeleton`: a placeholder in the shape of the content that is about to appear.
 * `<div aria-busy="true"><pn-skeleton width="60%" /></div>` – the app sets `aria-busy` on the loading area;
 * the placeholders are invisible to screen readers.
 */
@Component({
  selector: 'pn-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'classes()',
    'aria-hidden': 'true',
    '[style.width]': 'cssWidth()',
    '[style.height]': 'cssHeight()',
  },
  template: ``,
})
export class PnSkeleton {
  readonly variant = input<'text' | 'block' | 'circle'>('text');
  readonly width = input<number | string>();
  readonly height = input<number | string>();
  protected readonly classes = computed(() => `pn-skel pn-skel-${this.variant()}`);
  protected readonly cssWidth = computed(() => cssLength(this.width()));
  protected readonly cssHeight = computed(() => cssLength(this.height()));
}
