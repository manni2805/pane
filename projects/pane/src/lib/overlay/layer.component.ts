import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import type { PnPhase } from './presence';
import { lockScroll } from './scroll-lock';
import { PnToBody } from './to-body.directive';

/** Internal: scrim and stage of a presented Sheet, Dialog or Menu on the body. Render it while the phase is not `out`. */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- internal, the markup of the specification is a plain <div>
  selector: 'div[pnLayer]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [PnToBody],
  host: { '[class]': 'classes()', '[attr.inert]': "phase() === 'leaving' ? '' : null" },
  // A tap on the scrim must not pull the focus out of the overlay. Escape is its keyboard counterpart.
  template: `<div
      class="pn-layer-scrim"
      aria-hidden="true"
      (mousedown)="$event.preventDefault()"
      (click)="scrimClick.emit()"
    ></div>
    <ng-content />`,
})
export class PnLayer {
  readonly kind = input.required<'sheet' | 'dialog' | 'menu'>({ alias: 'pnLayer' });
  readonly phase = input.required<PnPhase>();
  readonly scrimClick = output();

  protected readonly classes = computed(() => {
    const phase = this.phase();
    const motion = phase === 'in' || phase === 'pre' ? ` pn-layer-${phase}` : '';
    return `pn-layer pn-layer-${this.kind()}${motion}`;
  });

  constructor() {
    const body = inject(DOCUMENT).body;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // As in the reference a menu leaves the page free.
      if (this.kind() !== 'menu') destroyRef.onDestroy(lockScroll(body));
    });
  }
}
