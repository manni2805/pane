import { DestroyRef, Directive, ElementRef, afterEveryRender, inject } from '@angular/core';

/**
 * Internal: tells the panel of a sheet how high its buttons at the bottom edge are. They are sticky and lie over the
 * content, which the browser does not know when it scrolls a focused field into view (WCAG 2.2, 2.4.11);
 * `scroll-padding` in components.css keeps `--pn-sheet-reserve` free. Finds the `[pnActions]` slot and elements of
 * the class `pn-sheet-actions` in the content, whenever they appear.
 */
@Directive({ selector: '[pnSheetReserve]', host: { '(focusin)': 'focused($event)' } })
export class PnSheetReserve {
  private readonly panel = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private bars: HTMLElement[] = [];
  private reserved = 0;
  private observer: ResizeObserver | undefined;

  constructor() {
    // Not on the server. The early phases come before the afterNextRender() in which an app focuses the field of a
    // new step, so the browser already scrolls it to the right place.
    afterEveryRender({
      earlyRead: () => this.find(),
      write: (changed) => changed && this.measure(),
    });
    inject(DestroyRef).onDestroy(() => this.observer?.disconnect());
  }

  /**
   * Safari scrolls a focused element without regard to `scroll-padding`, but honours it in `scrollIntoView()`. Not for
   * a pressed button (no `:focus-visible`): it must not move between press and release, or the click is lost. A text
   * field matches on a press too; it takes the focus on the press, so nothing is lost when it moves.
   */
  protected focused(event: FocusEvent): void {
    const target = event.target as HTMLElement;
    if (target.matches(':focus-visible')) this.scrollTo(target);
  }

  /** Looks for the buttons after every render; only new or removed ones cost a measurement. */
  private find(): boolean {
    const bars = Array.from(this.panel.querySelectorAll<HTMLElement>('.pn-sheet-actions'));
    if (bars.length === this.bars.length && bars.every((bar, i) => bar === this.bars[i])) {
      return false;
    }
    this.bars = bars;
    this.observer?.disconnect();
    // jsdom, in which apps test, has no ResizeObserver.
    if (typeof ResizeObserver !== 'undefined') {
      this.observer ??= new ResizeObserver(() => this.measure());
      for (const bar of bars) this.observer.observe(bar);
    }
    return true;
  }

  private measure(): void {
    const height = Math.max(0, ...this.bars.map((bar) => bar.offsetHeight));
    if (height === this.reserved) return;
    this.reserved = height;
    this.panel.style.setProperty('--pn-sheet-reserve', `${height}px`);
    this.reveal();
  }

  /** Buttons that appear or grow must not cover the field the user is in. One scrolled away on purpose stays there. */
  private reveal(): void {
    const focused = this.panel.querySelector<HTMLElement>(':focus');
    if (!focused) return;
    const { top, bottom } = focused.getBoundingClientRect();
    const end = bottom + (parseFloat(getComputedStyle(focused).scrollMarginBottom) || 0);
    const covered = this.bars.some((bar) => {
      const { top: from, bottom: to } = bar.getBoundingClientRect();
      return end > from && top < to;
    });
    if (covered) this.scrollTo(focused);
  }

  /** Not to the buttons, which are visible anyway, and not in a sheet rendered in place: that would move the page. */
  private scrollTo(element: HTMLElement): void {
    if (element.closest('.pn-sheet-actions') || !this.panel.closest('.pn-layer')) return;
    element.scrollIntoView?.({ block: 'nearest' }); // jsdom has none
  }
}
