import { DestroyRef, Directive, ElementRef, afterNextRender, inject, signal } from '@angular/core';

/** What the component behind the bar tells the directive. */
export interface PnSlideSource {
  /** Index of the selected item, -1 while nothing is selected. */
  index: () => number;
  /** Called once on release with the item under the finger. */
  pick: (index: number) => void;
  disabled?: () => boolean;
}

interface Slide {
  id: number;
  startX: number;
  lastX: number;
  lastTime: number;
  /** Left edge of the bar's content box in the viewport. */
  left: number;
  moving: boolean;
  over: number;
}

/**
 * Internal: slide pick with the glass thumb (Pane 3.4.0), for Segmented and TabBar. Tap as before, or press and
 * slide along the bar; the selection lands where the finger lifts. The host renders a `.pn-slide-thumb` and marks
 * its items with `data-pn-slide`; it calls `connect()` once and `place()` after every render that moves the selection.
 * Port of `useSlidePick` in components/bundle.js; the look comes from components.css.
 */
@Directive({
  selector: '[pnSlidePick]',
  host: {
    class: 'pn-slide',
    '(pointerdown)': 'down($event)',
    '(pointerup)': 'up($event)',
    '(pointercancel)': 'cancel($event)',
    '(lostpointercapture)': 'lost($event)',
  },
})
export class PnSlidePick {
  /** Item under the finger while sliding, otherwise -1. */
  readonly over = signal(-1);
  private readonly bar = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private source: PnSlideSource | null = null;
  private slide: Slide | null = null;
  private swallowClick = false;
  private observer: ResizeObserver | null = null;
  private readonly observed = new Set<Element>();

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const swallow = (e: Event) => {
        if (!this.swallowClick) return;
        this.swallowClick = false;
        e.preventDefault();
        e.stopPropagation();
      };
      // A host listener would schedule change detection for every hover move.
      const move = (e: PointerEvent) => this.move(e);
      this.bar.addEventListener('pointermove', move);
      destroyRef.onDestroy(() => this.bar.removeEventListener('pointermove', move));
      this.bar.addEventListener('click', swallow, true);
      destroyRef.onDestroy(() => this.bar.removeEventListener('click', swallow, true));
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.place());
      this.observer = observer;
      this.observe();
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  connect(source: PnSlideSource): void {
    this.source = source;
  }

  /** Puts the thumb under the selected item, or hides it; does nothing while the finger leads. */
  place(): void {
    this.observe();
    const thumb = this.thumb();
    if (!thumb || this.slide?.moving) return;
    const item = this.items()[this.source?.index() ?? -1];
    thumb.style.opacity = item ? '1' : '0';
    if (item) this.moveThumb(thumb, item.offsetLeft, item.offsetWidth);
  }

  /**
   * Watches the bar and its items: when the web font arrives, the items change but the bar keeps its size.
   * An element that is observed twice reports again, so every element is observed only once.
   */
  private observe(): void {
    if (!this.observer) return;
    const now = new Set<Element>([this.bar, ...this.items()]);
    for (const element of this.observed) {
      if (now.has(element)) continue;
      this.observer.unobserve(element);
      this.observed.delete(element);
    }
    for (const element of now) {
      if (this.observed.has(element)) continue;
      this.observed.add(element);
      this.observer.observe(element);
    }
  }

  protected down(e: PointerEvent): void {
    // While a finger slides, a second one is ignored; a press whose release was lost makes way.
    if (this.slide && this.slide.id !== e.pointerId) return;
    this.end(false);
    const items = this.items();
    if (!this.source || this.source.disabled?.() || items.length < 2 || e.button !== 0) return;
    const index = this.source.index();
    this.slide = {
      id: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: e.timeStamp,
      left: this.bar.getBoundingClientRect().left - this.bar.scrollLeft + this.bar.clientLeft,
      moving: false,
      over: index,
    };
    // Pressing the selected item lifts the glass.
    if (items[index]?.contains(e.target as Node)) this.bar.classList.add('pn-slide-press');
  }

  private move(e: PointerEvent): void {
    const slide = this.slide;
    if (!slide || e.pointerId !== slide.id) return;
    // The release happened outside, or the control was disabled on the way.
    if (e.buttons === 0 || this.source?.disabled?.()) {
      this.end(false);
      return;
    }
    if (!slide.moving) {
      if (Math.abs(e.clientX - slide.startX) < 8) return;
      slide.moving = true;
      try {
        this.bar.setPointerCapture(e.pointerId);
      } catch {
        // The pointer is already gone; sliding still works inside the bar.
      }
      this.bar.classList.add('pn-slide-press', 'pn-slide-drag');
    }
    const items = this.items();
    const x = e.clientX - slide.left;
    const over = nearest(items, x);
    const [current, first, last, thumb] = [items[over], items[0], items.at(-1), this.thumb()];
    if (!current || !first || !last || !thumb) return;
    const width = current.offsetWidth;
    const max = last.offsetLeft + last.offsetWidth - width;
    // A little rubber band at both ends.
    const left = Math.max(first.offsetLeft - 6, Math.min(max + 6, x - width / 2));
    const speed = Math.abs(e.clientX - slide.lastX) / Math.max(1, e.timeStamp - slide.lastTime); // px per ms
    slide.lastX = e.clientX;
    slide.lastTime = e.timeStamp;
    thumb.style.opacity = '1';
    this.moveThumb(thumb, left, width);
    thumb.style.setProperty('--pn-stretch', String(Math.min(1.22, 1 + speed * 0.18)));
    slide.over = over;
    this.over.set(over);
  }

  protected up(e: PointerEvent): void {
    if (this.slide?.id === e.pointerId) this.end(true);
  }

  protected cancel(e: PointerEvent): void {
    if (this.slide?.id === e.pointerId) this.end(false);
  }

  /** Touch: the button's implicit capture ends when the bar takes over; only the bar's own loss counts. */
  protected lost(e: PointerEvent): void {
    if (e.target === this.bar && this.slide?.moving && this.slide.id === e.pointerId)
      this.end(true);
  }

  private end(commit: boolean): void {
    const slide = this.slide;
    this.slide = null;
    this.bar.classList.remove('pn-slide-press', 'pn-slide-drag');
    this.thumb()?.style.setProperty('--pn-stretch', '1');
    if (!slide?.moving) return;
    this.swallowClick = true; // the click that follows the release is not a tap
    setTimeout(() => (this.swallowClick = false));
    this.over.set(-1);
    if (commit && !this.source?.disabled?.() && slide.over !== this.source?.index()) {
      this.source?.pick(slide.over);
    }
    this.place();
  }

  private moveThumb(thumb: HTMLElement, left: number, width: number): void {
    thumb.style.width = `${width}px`;
    // Not `transform`: the browser would scale it together with the lifted thumb (CSS property `scale`).
    thumb.style.setProperty('translate', `${left}px`);
  }

  private items(): HTMLElement[] {
    return Array.from(this.bar.querySelectorAll<HTMLElement>('[data-pn-slide]'));
  }

  private thumb(): HTMLElement | null {
    return this.bar.querySelector<HTMLElement>('.pn-slide-thumb');
  }
}

/** Index of the item whose centre is closest to `x`. */
function nearest(items: HTMLElement[], x: number): number {
  let best = 0;
  let distance = Infinity;
  items.forEach((item, i) => {
    const d = Math.abs(item.offsetLeft + item.offsetWidth / 2 - x);
    if (d < distance) {
      distance = d;
      best = i;
    }
  });
  return best;
}
