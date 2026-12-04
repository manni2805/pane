import { DOCUMENT } from '@angular/common';
import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';

/**
 * Internal: moves its element to the end of `<body>`, so that no ancestor clips, transforms or covers the overlay
 * (React: `createPortal`). Angular keeps the bindings; the element leaves with its view.
 */
@Directive({ selector: '[pnToBody]' })
export class PnToBody {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly body = inject(DOCUMENT).body;

  constructor() {
    // `write` runs before the focus and the position of the overlay, which need the final place.
    afterNextRender({ write: () => this.body.append(this.element) });
    // Angular removes only the host when a whole component goes; this element is no longer inside it.
    inject(DestroyRef).onDestroy(() => this.element.remove());
  }
}
