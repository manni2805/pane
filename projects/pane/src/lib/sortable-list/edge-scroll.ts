/** Height of the zone at the edge in which a drag scrolls. */
const ZONE = 48;
/** Speed at the very edge, in px per ms. */
const SPEED = 0.6;

/**
 * Internal: scrolls the container around a list while a dragged row is held at its upper or lower edge – as far as
 * the list goes, and only towards the side the pointer has moved to, so that a row picked up at the edge stays put.
 */
export class EdgeScroll {
  private readonly scroller: HTMLElement | null;
  private frame = 0;
  private time = 0;
  private y: number | null = null;
  private direction: number;

  constructor(
    private readonly list: HTMLElement,
    distance: number,
    /** The list has moved under the pointer. */
    private readonly scrolled: () => void,
  ) {
    this.scroller = scrollerOf(list);
    this.direction = Math.sign(distance);
    if (this.scroller) this.frame = requestAnimationFrame(this.step);
  }

  point(y: number): void {
    if (this.y !== null && y !== this.y) this.direction = Math.sign(y - this.y);
    this.y = y;
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
  }

  private readonly step = (now: number): void => {
    const passed = Math.min(32, now - (this.time || now - 16));
    this.time = now;
    const distance = this.speed() * passed;
    // The browser may round to whole pixels; less than one would never get anywhere.
    if (distance && this.scroller) {
      this.scroller.scrollTop += Math.sign(distance) * Math.max(1, Math.abs(distance));
      this.scrolled();
    }
    this.frame = requestAnimationFrame(this.step);
  };

  private speed(): number {
    if (!this.scroller || this.y === null) return 0;
    const { top, bottom } = visiblePart(this.scroller);
    const list = this.list.getBoundingClientRect();
    const below = this.y - (bottom - ZONE);
    const above = top + ZONE - this.y;
    if (below > 0 && this.direction > 0 && list.bottom > bottom) {
      return SPEED * Math.min(1, below / ZONE);
    }
    if (above > 0 && this.direction < 0 && list.top < top) {
      return -SPEED * Math.min(1, above / ZONE);
    }
    return 0;
  }
}

/** The nearest container that scrolls, otherwise the page – unless the list is in an overlay, which the page is not behind. */
function scrollerOf(list: HTMLElement): HTMLElement | null {
  const doc = list.ownerDocument;
  for (let el = list.parentElement; el && el !== doc.body; el = el.parentElement) {
    const style = getComputedStyle(el);
    if (/auto|scroll/.test(style.overflowY) && el.scrollHeight > el.clientHeight) return el;
    if (style.position === 'fixed') return null;
  }
  return doc.scrollingElement as HTMLElement | null;
}

/** Top and bottom in the window, without what lies over the content (`scroll-padding`, e.g. the buttons of a sheet). */
function visiblePart(scroller: HTMLElement): { top: number; bottom: number } {
  const doc = scroller.ownerDocument;
  const height = doc.documentElement.clientHeight;
  const style = getComputedStyle(scroller);
  const padding = (value: string) => parseFloat(value) || 0;
  const box =
    scroller === doc.scrollingElement
      ? { top: 0, bottom: height }
      : scroller.getBoundingClientRect();
  return {
    top: Math.max(0, box.top + padding(style.scrollPaddingTop)),
    bottom: Math.min(height || Infinity, box.bottom - padding(style.scrollPaddingBottom)),
  };
}
