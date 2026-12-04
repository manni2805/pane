import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnI18n } from '../i18n/pn-i18n';
import { PnCarousel } from './carousel.component';

/** Width of the track; a slide is as wide as the track and 12 px apart from the next. */
const WIDTH = 300;
const STEP = WIDTH + 12;

@Component({
  imports: [PnCarousel],
  template: `<pn-carousel
    class="app-own"
    label="Photos"
    [(index)]="index"
    [peek]="peek()"
    [dots]="dots()"
  >
    @for (name of names(); track name) {
      <div class="photo">
        <button type="button">{{ name }}</button>
      </div>
    }
    @if (image()) {
      <img src="/a.jpg" alt="Lake" />
    }
  </pn-carousel>`,
})
class Host {
  readonly index = signal(0);
  readonly peek = signal(false);
  readonly dots = signal(true);
  readonly image = signal(false);
  readonly names = signal(['One', 'Two', 'Three']);
}

@Component({
  imports: [PnCarousel],
  template: `<pn-carousel label="Photos" peek>
    <p>{{ first }}</p>
    <p>Two</p>
  </pn-carousel>`,
})
class StaticHost {
  readonly first = 'One';
}

/** A carousel inside a closed panel has no size. */
const layout = { hidden: false, width: WIDTH };

/** jsdom has no layout: offsets follow from the position among the siblings. */
function stubLayout() {
  layout.hidden = false;
  layout.width = WIDTH;
  vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    if (layout.hidden) return 0;
    return Array.from(this.parentElement?.children ?? []).indexOf(this) * (layout.width + 12);
  });
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(() =>
    layout.hidden ? 0 : layout.width,
  );
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(function (this: Element) {
    if (layout.hidden) return 0;
    return Math.max(layout.width, this.children.length * (layout.width + 12) - 12);
  });
}

class ResizeObserverStub {
  static last: ResizeObserverStub | undefined;
  target: Element | undefined;
  disconnected = false;
  constructor(readonly callback: () => void) {
    ResizeObserverStub.last = this;
  }
  observe(el: Element) {
    this.target = el;
  }
  disconnect() {
    this.disconnected = true;
  }
}

async function render(index = 0) {
  // The tests run the animation frames themselves: on a busy machine a real one arrives late.
  const frames = new Map<number, FrameRequestCallback>();
  let lastFrame = 0;
  vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => {
    frames.set(++lastFrame, run);
    return lastFrame;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  const nextFrame = () => {
    const due = [...frames.values()];
    frames.clear();
    due.forEach((run) => run(performance.now()));
  };
  TestBed.inject(PnI18n).setLang('en');
  const fixture = TestBed.createComponent(Host);
  document.body.appendChild(fixture.nativeElement as HTMLElement);
  fixture.componentInstance.index.set(index);
  const scrolls: ScrollToOptions[] = [];
  // Scrolling arrives at once unless a test freezes it.
  const motion = { frozen: false };
  Element.prototype.scrollTo = function (this: Element, options?: ScrollToOptions | number) {
    if (typeof options !== 'object') return;
    scrolls.push(options);
    if (!motion.frozen) this.scrollLeft = options.left ?? 0;
  } as typeof Element.prototype.scrollTo;
  fixture.autoDetectChanges();
  await fixture.whenStable();
  const el = (fixture.nativeElement as HTMLElement).querySelector('pn-carousel') as HTMLElement;
  const track = el.querySelector<HTMLElement>('.pn-carousel-track')!;
  const slides = () => Array.from(track.children) as HTMLElement[];
  const arrow = (kind: 'prev' | 'next') =>
    el.querySelector<HTMLButtonElement>(`button.pn-carousel-arrow.pn-carousel-${kind}`);
  const key = async (k: string, target: HTMLElement = track, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true,
      ...init,
    });
    target.dispatchEvent(event);
    await fixture.whenStable();
    return event;
  };
  /** A finger or the track itself moves to a position; `rest` waits until scrolling has settled. */
  const scroll = async (left: number, rest = true) => {
    track.scrollLeft = left;
    track.dispatchEvent(new Event('scroll'));
    nextFrame();
    if (rest) await new Promise((done) => setTimeout(done, 180));
    await fixture.whenStable();
  };
  /** Changes the slides and waits for the carousel to notice. */
  const change = async (run: (host: Host) => void) => {
    run(fixture.componentInstance);
    await fixture.whenStable();
    await new Promise((done) => setTimeout(done));
    await fixture.whenStable();
  };
  const host = fixture.componentInstance;
  return { fixture, host, el, track, slides, arrow, key, scroll, change, scrolls, motion };
}

describe('PnCarousel', () => {
  const initialLang = document.documentElement.lang;
  const initialScrollTo = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTo');
  beforeEach(stubLayout);
  afterEach(() => {
    document.documentElement.lang = initialLang;
    document.documentElement.removeAttribute('data-reduce-motion');
    if (initialScrollTo) Object.defineProperty(Element.prototype, 'scrollTo', initialScrollTo);
    else delete (Element.prototype as Partial<Element>).scrollTo;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('is a named region with a focusable track and one named group per slide', async () => {
    const { el, track, slides } = await render();
    expect(el.className.split(' ').sort()).toEqual(['app-own', 'pn-carousel']);
    expect(getComputedStyle(el).display).toBe('block');
    expect(el.getAttribute('role')).toBe('region');
    expect(el.getAttribute('aria-roledescription')).toBe('Carousel');
    expect(el.getAttribute('aria-label')).toBe('Photos');
    expect(track.parentElement?.className).toBe('pn-carousel-view');
    expect(track.tabIndex).toBe(0);
    expect(track.getAttribute('role')).toBe('group');
    expect(track.getAttribute('aria-label')).toBe('Slides');
    expect(slides()).toHaveLength(3);
    expect(slides()[1]?.className.split(' ').sort()).toEqual(['photo', 'pn-carousel-slide']);
    expect(slides()[1]?.getAttribute('role')).toBe('group');
    expect(slides()[1]?.getAttribute('aria-roledescription')).toBe('Slide');
    expect(slides()[1]?.getAttribute('aria-label')).toBe('2 of 3');
  });

  it('speaks the language of the page', async () => {
    const { fixture, el, track, slides, arrow } = await render(1);
    expect(arrow('prev')?.getAttribute('aria-label')).toBe('Previous slide');
    expect(arrow('next')?.getAttribute('aria-label')).toBe('Next slide');
    expect(el.querySelector('.pn-dots')?.getAttribute('aria-label')).toBe('Slide 2 of 3');
    TestBed.inject(PnI18n).setLang('de');
    await fixture.whenStable();
    expect(el.getAttribute('aria-roledescription')).toBe('Karussell');
    expect(track.getAttribute('aria-label')).toBe('Folien');
    expect(slides()[0]?.getAttribute('aria-roledescription')).toBe('Folie');
    expect(slides()[0]?.getAttribute('aria-label')).toBe('1 von 3');
    expect(arrow('prev')?.getAttribute('aria-label')).toBe('Vorherige Folie');
    expect(arrow('next')?.getAttribute('aria-label')).toBe('Nächste Folie');
    expect(el.querySelector('.pn-dots')?.getAttribute('aria-label')).toBe('Folie 2 von 3');
  });

  it('starts at the given slide without an animation', async () => {
    const { track, scrolls, el } = await render(2);
    expect(track.scrollLeft).toBe(2 * STEP);
    expect(scrolls).toEqual([{ left: 2 * STEP, behavior: 'auto' }]);
    expect(el.querySelectorAll('.pn-dot')[2]?.classList).toContain('pn-dot-on');
  });

  it('moves with the arrows and drops the one that cannot go further', async () => {
    const { fixture, host, arrow, scrolls, track } = await render();
    expect(arrow('prev')).toBeNull();
    arrow('next')?.click();
    await fixture.whenStable();
    expect(host.index()).toBe(1);
    expect(scrolls).toEqual([{ left: STEP, behavior: 'smooth' }]);
    expect(arrow('prev')).not.toBeNull();
    expect(document.activeElement).not.toBe(track);
    arrow('next')?.focus();
    arrow('next')?.click();
    await fixture.whenStable();
    expect(host.index()).toBe(2);
    expect(arrow('next')).toBeNull();
    expect(document.activeElement).toBe(track);
    arrow('prev')?.click();
    await fixture.whenStable();
    arrow('prev')?.focus();
    expect(document.activeElement).not.toBe(track);
    arrow('prev')?.click();
    await fixture.whenStable();
    expect(host.index()).toBe(0);
    expect(document.activeElement).toBe(track);
  });

  it('moves with the keyboard, stops at the ends and ignores modifiers', async () => {
    const { host, key } = await render();
    expect((await key('ArrowRight')).defaultPrevented).toBe(true);
    expect(host.index()).toBe(1);
    await key('End');
    expect(host.index()).toBe(2);
    await key('ArrowRight');
    expect(host.index()).toBe(2);
    await key('ArrowLeft');
    expect(host.index()).toBe(1);
    await key('Home');
    expect(host.index()).toBe(0);
    for (const modifier of ['altKey', 'ctrlKey', 'metaKey'])
      expect((await key('ArrowRight', undefined, { [modifier]: true })).defaultPrevented).toBe(
        false,
      );
    expect((await key('a')).defaultPrevented).toBe(false);
    expect(host.index()).toBe(0);
  });

  it('leaves keys on a control inside a slide to that control', async () => {
    const { host, key, slides } = await render();
    const event = await key('ArrowRight', slides()[0]!.querySelector('button')!);
    expect(event.defaultPrevented).toBe(false);
    expect(host.index()).toBe(0);
  });

  it('follows swiping', async () => {
    const { host, scroll, scrolls } = await render();
    await scroll(STEP * 0.4, false);
    expect(host.index()).toBe(0);
    await scroll(STEP * 1.1, false);
    expect(host.index()).toBe(1);
    expect(scrolls).toEqual([]); // the scroll position already matches
  });

  it.each(['pointerdown', 'touchstart', 'wheel'])(
    'does not report slides it passes on the way until %s takes over',
    async (type) => {
      const { fixture, host, scroll, motion, track } = await render();
      motion.frozen = true;
      host.index.set(2);
      await fixture.whenStable();
      await scroll(STEP, false);
      expect(host.index()).toBe(2);
      track.dispatchEvent(new Event(type));
      await scroll(STEP, false);
      expect(host.index()).toBe(1);
    },
  );

  it('turns back when the way back is asked for before the scroll has moved', async () => {
    const { host, key, scrolls, motion } = await render();
    motion.frozen = true;
    await key('ArrowRight');
    await key('ArrowLeft');
    expect(host.index()).toBe(0);
    expect(scrolls.map((s) => s.left)).toEqual([STEP, 0]);
  });

  it('settles on the slide where scrolling has come to rest', async () => {
    const { fixture, host, scroll, motion } = await render();
    motion.frozen = true;
    host.index.set(2);
    await fixture.whenStable();
    await scroll(STEP);
    expect(host.index()).toBe(1);
  });

  it('keeps its slide when it is hidden while scrolling comes to rest', async () => {
    const { host, scroll } = await render(1);
    layout.hidden = true;
    await scroll(0);
    expect(host.index()).toBe(1);
  });

  it('jumps without an animation when motion is reduced', async () => {
    const { fixture, host, scrolls } = await render();
    document.documentElement.setAttribute('data-reduce-motion', '');
    host.index.set(1);
    await fixture.whenStable();
    expect(scrolls).toEqual([{ left: STEP, behavior: 'auto' }]);
  });

  it('jumps without an animation when the system reduces motion', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
    }));
    const { fixture, host, scrolls } = await render();
    host.index.set(1);
    await fixture.whenStable();
    expect(scrolls).toEqual([{ left: STEP, behavior: 'auto' }]);
  });

  it('stops watching and reporting when it is destroyed', async () => {
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
    const { fixture, host, track } = await render();
    track.scrollLeft = STEP;
    track.dispatchEvent(new Event('scroll'));
    const clear = vi.spyOn(globalThis, 'clearTimeout');
    const cancel = vi.spyOn(globalThis, 'cancelAnimationFrame');
    fixture.destroy();
    expect(disconnect.mock.contexts).toHaveLength(1);
    expect(clear.mock.calls.some(([timer]) => timer !== undefined)).toBe(true);
    expect(cancel).toHaveBeenCalled();
    await new Promise((done) => setTimeout(done, 180));
    expect(host.index()).toBe(0);
  });

  it('shows its slide when it gets a size later or another one, without an animation', async () => {
    vi.stubGlobal('ResizeObserver', ResizeObserverStub);
    layout.hidden = true;
    const { fixture, host, track, scrolls } = await render(2);
    expect(scrolls).toEqual([]);
    const observer = ResizeObserverStub.last;
    expect(observer?.target).toBe(track);
    layout.hidden = false;
    observer?.callback();
    expect(scrolls).toEqual([{ left: 2 * STEP, behavior: 'auto' }]);
    layout.width = 200;
    observer?.callback();
    expect(scrolls[1]).toEqual({ left: 2 * 212, behavior: 'auto' });
    // a new height (a photo that has loaded) does not interrupt a swipe
    track.scrollLeft = 100;
    observer?.callback();
    expect(scrolls).toHaveLength(2);
    expect(host.index()).toBe(2);
    fixture.destroy();
    expect(observer?.disconnected).toBe(true);
  });

  it('keeps count when slides come and go', async () => {
    const { el, slides, arrow, change } = await render(2);
    await change((h) => h.names.set(['One', 'Two']));
    expect(slides().map((s) => s.getAttribute('aria-label'))).toEqual(['1 of 2', '2 of 2']);
    expect(el.querySelectorAll('.pn-dot')).toHaveLength(2);
    expect(el.querySelectorAll('.pn-dot')[1]?.classList).toContain('pn-dot-on');
    expect(arrow('next')).toBeNull();
    await change((h) => h.names.set(['One']));
    expect(el.querySelector('.pn-carousel-dots')).toBeNull();
    expect(arrow('prev')).toBeNull();
  });

  it('keeps the meaning of a slide that is an image itself', async () => {
    const { slides, change } = await render();
    await change((h) => h.image.set(true));
    const image = slides()[3];
    expect(image?.classList).toContain('pn-carousel-slide');
    expect(image?.hasAttribute('role')).toBe(false);
    expect(image?.hasAttribute('aria-label')).toBe(false);
    expect(slides()[0]?.getAttribute('aria-label')).toBe('1 of 4');
  });

  it('shows dots unless turned off and peeks only when asked to', async () => {
    const { fixture, host, el } = await render();
    expect(el.querySelector('.pn-carousel-dots > .pn-dots')).not.toBeNull();
    expect(el.classList).not.toContain('pn-carousel-peek');
    host.dots.set(false);
    host.peek.set(true);
    await fixture.whenStable();
    expect(el.querySelector('.pn-dots')).toBeNull();
    expect(el.classList).toContain('pn-carousel-peek');
  });

  it('works with plain attributes and without a binding for index', async () => {
    const fixture = TestBed.createComponent(StaticHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const el = (fixture.nativeElement as HTMLElement).querySelector('pn-carousel');
    expect(el?.classList).toContain('pn-carousel-peek');
    expect(el?.querySelectorAll('.pn-dot')).toHaveLength(2);
    expect(el?.querySelector('.pn-dot')?.classList).toContain('pn-dot-on');
  });
});
