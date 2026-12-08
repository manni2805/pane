import { lockScroll } from './scroll-lock';

describe('lockScroll', () => {
  const root = document.documentElement;
  const body = document.body;

  /**
   * jsdom has no layout. As in Chrome with `scrollbar-gutter: stable` and nothing to scroll: the window is 1024 px
   * wide, `clientWidth` of the root reports the full width (no scrollbar is shown), but the root box is laid out
   * `gutter` px narrower (the reserved gutter, here with a fraction as at 125 % zoom).
   */
  const withGutter = (gutter: number) => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 });
    Object.defineProperty(root, 'clientWidth', { configurable: true, value: 1024 });
    vi.spyOn(root, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 1024 - gutter, 600));
  };

  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(root, 'clientWidth');
    body.removeAttribute('style');
    root.removeAttribute('style');
  });

  it('stops the page from scrolling and restores its overflow', () => {
    withGutter(0);
    body.style.overflow = 'auto';
    const release = lockScroll(body);
    expect(body.style.overflow).toBe('hidden');
    release();
    expect(body.style.overflow).toBe('auto');
  });

  it('hands the reserved scrollbar gutter to the overlay and pads the page by its width', () => {
    // components.css reserves the gutter (scrollbar-gutter: stable); a fixed scrim cannot paint into it, so a strip
    // at the right edge stayed undimmed.
    withGutter(15.2);
    body.style.paddingRight = '4px';
    const release = lockScroll(body);
    expect(root.style.getPropertyValue('scrollbar-gutter')).toBe('auto');
    expect(body.style.paddingRight).toBe('19.2px'); // the page does not move sideways
    release();
    expect(root.style.getPropertyValue('scrollbar-gutter')).toBe('');
    expect(body.style.paddingRight).toBe('4px');
  });

  it('leaves the gutter and the padding alone where scrollbars overlay the page', () => {
    withGutter(0);
    const release = lockScroll(body);
    expect(root.style.getPropertyValue('scrollbar-gutter')).toBe('');
    expect(body.style.paddingRight).toBe('');
    release();
  });

  it('measures no gutter where nothing is laid out, e.g. in a hidden frame', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 });
    const release = lockScroll(body); // jsdom lays nothing out: the root box is 0 px wide
    expect(body.style.paddingRight).toBe('');
    expect(root.style.getPropertyValue('scrollbar-gutter')).toBe('');
    release();
  });

  it('releases only when the last of overlapping locks is gone', () => {
    withGutter(15);
    const first = lockScroll(body);
    const second = lockScroll(body);
    first();
    expect(body.style.overflow).toBe('hidden');
    expect(body.style.paddingRight).toBe('15px');
    second();
    expect(body.style.overflow).toBe('');
    expect(body.style.paddingRight).toBe('');
    expect(root.style.getPropertyValue('scrollbar-gutter')).toBe('');
  });
});
