import { Directive, ElementRef, afterEveryRender, inject, signal } from '@angular/core';

/**
 * Internal: hides the wrapper of a slot into which nothing is projected. Angular cannot tell a component whether an
 * attribute slot is filled, so it looks at the result after every render.
 */
@Directive({
  selector: '[pnHideEmpty]',
  exportAs: 'pnHideEmpty',
  host: { '[style.display]': "empty() ? 'none' : null" },
})
export class PnHideEmpty {
  readonly empty = signal(false);

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterEveryRender({
      read: () => this.empty.set(!element.childElementCount && !element.textContent?.trim()),
    });
  }
}
