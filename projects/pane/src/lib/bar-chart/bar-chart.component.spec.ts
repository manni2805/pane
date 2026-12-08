import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnI18n } from '../i18n/pn-i18n';
import { PnBarChart, type PnBarChartSeries } from './bar-chart.component';

@Component({
  imports: [PnBarChart],
  template: `<pn-bar-chart
      [categories]="categories()"
      [series]="series()"
      [label]="label()"
      [format]="format()"
      [height]="height()"
      [horizontal]="horizontal()"
      [highlight]="highlight()"
      [surface]="surface()"
    />
    <button type="button" class="outside">Outside</button>`,
})
class Host {
  readonly categories = signal(['Jan', 'Feb', 'Mar']);
  readonly series = signal<PnBarChartSeries[]>([{ name: 'Spending', values: [10, 20, 30] }]);
  readonly label = signal('Spending per month');
  readonly format = signal<((value: number) => string) | undefined>(undefined);
  readonly height = signal<number | string>(220);
  readonly horizontal = signal(false);
  readonly highlight = signal<number | undefined>(undefined);
  readonly surface = signal<'surface' | 'bg'>('surface');
}

const STACK: PnBarChartSeries[] = [
  { name: 'Rent', values: [10, 0, 5] },
  { name: 'Food', values: [20, 5, 1000.5] },
];

/** jsdom has no layout: 400 px wide charts, a readout of 100 × 40 px, text measured as 0.6 em per character. */
function stubLayout(width = 400) {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(width);
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(40);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
}

async function render(change: (h: Host) => void = () => {}, lang: 'de' | 'en' = 'en') {
  TestBed.inject(PnI18n).setLang(lang);
  const fixture = TestBed.createComponent(Host);
  change(fixture.componentInstance);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  await fixture.whenStable();
  const root = (fixture.nativeElement as HTMLElement).querySelector('pn-bar-chart') as HTMLElement;
  const plot = root.querySelector('.pn-chart-plot') as HTMLElement;
  const texts = (selector: string) =>
    Array.from(root.querySelectorAll(selector), (e) => e.textContent?.trim());
  const key = async (k: string, init: KeyboardEventInit = {}) => {
    const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init });
    plot.dispatchEvent(e);
    await fixture.whenStable();
    return e;
  };
  const pointer = async (type: string, init: PointerEventInit = {}, target: Element = plot) => {
    target.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'mouse', ...init }));
    await fixture.whenStable();
  };
  const tip = () => root.querySelector<HTMLElement>('.pn-chart-tip');
  const at = () => tip()?.querySelector('.pn-chart-tip-title')?.textContent;
  const tipPosition = () => [tip()?.style.left, tip()?.style.top];
  const live = () => root.querySelector('[aria-live]')?.textContent?.trim();
  return {
    fixture,
    host: fixture.componentInstance,
    root,
    plot,
    texts,
    key,
    pointer,
    tip,
    at,
    tipPosition,
    live,
  };
}

const paths = (root: ParentNode, selector = '.pn-barchart-seg') =>
  Array.from(root.querySelectorAll(selector), (e) => [
    e.getAttribute('class'),
    e.getAttribute('d'),
  ]);
const dimmed = (root: ParentNode, selector: string) =>
  Array.from(root.querySelectorAll(selector), (e) => e.classList.contains('pn-barchart-dim'));

describe('PnBarChart', () => {
  const initialLang = document.documentElement.lang;
  beforeEach(() => stubLayout());
  afterEach(() => {
    vi.restoreAllMocks();
    document.documentElement.lang = initialLang;
  });

  describe('figure', () => {
    it('is named by the label and carries the chart classes', async () => {
      const { root, host, fixture } = await render();
      expect(root.getAttribute('role')).toBe('figure');
      expect(root.getAttribute('aria-label')).toBe('Spending per month');
      expect([...root.classList].sort()).toEqual(['pn-barchart', 'pn-chart']);
      host.surface.set('bg');
      host.horizontal.set(true);
      await fixture.whenStable();
      expect(root.classList).toContain('pn-chart-bg');
      expect(root.classList).toContain('pn-barchart-h');
    });

    it('is as wide as its box and 220 px high; height takes an attribute string', async () => {
      const { root, plot, host, fixture } = await render();
      const svg = () => root.querySelector('.pn-chart-plot > svg')!;
      expect(svg().getAttribute('width')).toBe('400');
      expect(svg().getAttribute('height')).toBe('220');
      expect(svg().getAttribute('aria-hidden')).toBe('true');
      expect(plot.style.height).toBe('220px');
      host.height.set('160');
      await fixture.whenStable();
      expect(svg().getAttribute('height')).toBe('160');
      expect(plot.style.height).toBe('160px');
      for (const unusable of ['', 'auto', 0, -5]) {
        host.height.set(unusable);
        await fixture.whenStable();
        expect(svg().getAttribute('height')).toBe('220');
      }
    });

    it('keeps a plot in a box that is too small for its axis', async () => {
      vi.restoreAllMocks();
      stubLayout(30);
      const { root } = await render((h) => h.height.set(20));
      // the axis takes at most half of the width, the plot is at least 24 px high
      const grid = root.querySelector('.pn-chart-grid')!;
      expect([grid.getAttribute('x1'), grid.getAttribute('y1')]).toEqual(['15', '31.5']);
    });

    it('draws nothing until it knows its width, and follows a resize', async () => {
      vi.restoreAllMocks();
      stubLayout(0);
      const { root, fixture } = await render();
      expect(root.querySelector('svg')).toBeNull();
      expect(root.querySelector('table')).not.toBeNull();
      vi.restoreAllMocks();
      stubLayout(300);
      window.dispatchEvent(new Event('resize'));
      await fixture.whenStable();
      expect(root.querySelector('svg')?.getAttribute('width')).toBe('300');
    });
  });

  it('removes its document and window listeners on destroy', async () => {
    const open = new Set<unknown>();
    for (const target of [document, window]) {
      const add = target.addEventListener.bind(target);
      const remove = target.removeEventListener.bind(target);
      vi.spyOn(target, 'addEventListener').mockImplementation((type: string, l: unknown) => {
        if (type === 'pointerdown' || type === 'resize') open.add(l);
        add(type, l as EventListener);
      });
      vi.spyOn(target, 'removeEventListener').mockImplementation((type: string, l: unknown) => {
        open.delete(l);
        remove(type, l as EventListener);
      });
    }
    const { fixture, key } = await render();
    await key('Home');
    expect(open.size).toBe(2);
    fixture.destroy();
    expect(open.size).toBe(0);
  });

  it('observes its size where the browser can, and stops on destroy', async () => {
    let resized = () => {};
    const observe = vi.fn();
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resized = callback;
        }
        observe = observe;
        disconnect = disconnect;
      },
    );
    try {
      const { fixture, root } = await render();
      expect(observe).toHaveBeenCalledWith(root);
      stubLayout(300);
      resized();
      await fixture.whenStable();
      expect(root.querySelector('svg')?.getAttribute('width')).toBe('300');
      fixture.destroy();
      expect(disconnect).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('measures its labels with the text scale of the page', async () => {
    document.documentElement.style.setProperty('--pn-text-scale', '2');
    try {
      const { root } = await render();
      // two digits at 22 px → 27 + 8; 13 px above the plot, 28 + 6 px below it
      const grid = root.querySelector('.pn-chart-grid')!;
      expect([grid.getAttribute('x1'), grid.getAttribute('y1')]).toEqual(['35', '186.5']);
    } finally {
      document.documentElement.style.removeProperty('--pn-text-scale');
    }
  });

  it('never draws axis labels below 11 px, whatever the text scale', async () => {
    document.documentElement.style.setProperty('--pn-text-scale', '0.5');
    try {
      const { root } = await render();
      expect(root.querySelector('.pn-chart-grid')?.getAttribute('x1')).toBe('22'); // 14 + 8
    } finally {
      document.documentElement.style.removeProperty('--pn-text-scale');
    }
  });

  it('measures its labels again when the web font has arrived', async () => {
    let digit = 5;
    const context = { measureText: (t: string) => ({ width: t.length * digit }) };
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(context as never);
    let loaded = () => {};
    const ready = new Promise<void>((resolve) => (loaded = resolve));
    Object.defineProperty(document, 'fonts', { value: { ready }, configurable: true });
    try {
      const { fixture, root } = await render();
      const left = () => root.querySelector('.pn-chart-grid')?.getAttribute('x1');
      expect(left()).toBe('18'); // two digits + 8
      digit = 10;
      loaded();
      await ready;
      await fixture.whenStable();
      expect(left()).toBe('28');
    } finally {
      Reflect.deleteProperty(document, 'fonts');
    }
  });

  describe('columns', () => {
    it('draws one rounded column per category in data-1, 24 px wide, from zero', async () => {
      const { root } = await render();
      expect(root.querySelectorAll('.pn-barchart-col')).toHaveLength(3);
      expect(paths(root)).toEqual([
        ['pn-barchart-seg pn-chart-s1', 'M73 200V140Q73 136 77 136H93Q97 136 97 140V200Z'],
        ['pn-barchart-seg pn-chart-s1', 'M199 200V75Q199 71 203 71H219Q223 71 223 75V200Z'],
        ['pn-barchart-seg pn-chart-s1', 'M325 200V11Q325 7 329 7H345Q349 7 349 11V200Z'],
      ]);
      expect(root.querySelector('.pn-barchart-gap')).toBeNull();
    });

    it('labels the axis from zero with a grid line per value', async () => {
      const { root, texts } = await render();
      expect(texts('.pn-chart-tick')).toEqual(['0', '10', '20', '30', 'Jan', 'Feb', 'Mar']);
      expect(root.querySelectorAll('.pn-chart-grid')).toHaveLength(4);
    });

    it('thins out category labels that would touch', async () => {
      const { texts } = await render((h) => {
        h.categories.set(Array.from({ length: 24 }, (_, i) => `Week ${i + 1}`));
        h.series.set([{ name: 'S', values: Array.from({ length: 24 }, () => 1) }]);
      });
      const shown = texts('.pn-chart-tick').filter((t) => t?.startsWith('Week'));
      expect(shown[0]).toBe('Week 1');
      expect(shown.length).toBeGreaterThan(2);
      expect(shown.length).toBeLessThan(10);
    });

    it('cuts a long category name to its slot', async () => {
      const { texts } = await render((h) =>
        h.categories.set(['A category name far too long for its slot', 'Feb', 'Mar']),
      );
      // slot of 126 px − 8: 17 characters of 6.6 px
      expect(texts('.pn-chart-tick')[4]).toBe('A category name…');
    });

    it('stacks several series in the fixed colour order with 2 px of surface between', async () => {
      const { root } = await render((h) => {
        h.categories.set(['Jan', 'Feb']);
        h.series.set([
          { name: 'Rent', values: [10, 0] },
          { name: 'Food', values: [20, 5] },
        ]);
      });
      const [first, second] = Array.from(root.querySelectorAll('.pn-barchart-col'));
      expect(paths(first!)).toEqual([
        // square at the top, 2 px below the next segment at 136
        ['pn-barchart-seg pn-chart-s1', 'M105 200V138Q105 138 105 138H129Q129 138 129 138V200Z'],
        ['pn-barchart-seg pn-chart-s2', 'M105 136V11Q105 7 109 7H125Q129 7 129 11V136Z'],
      ]);
      expect(paths(first!, '.pn-barchart-gap')).toHaveLength(1);
      // a value of zero draws nothing, the other series keeps its colour
      expect(paths(second!).map((p) => p[0])).toEqual(['pn-barchart-seg pn-chart-s2']);
    });

    it('keeps 40 % of a narrow slot free', async () => {
      const { root } = await render((h) => {
        h.categories.set(Array.from({ length: 37 }, (_, i) => `${i}`));
        h.series.set([{ name: 'S', values: Array.from({ length: 37 }, () => 30) }]);
      });
      // slots of 10 px (400 − 22 px axis), columns of 6 px
      expect(paths(root)[0]![1]).toMatch(/^M24 200V10Q24 7 27 7H27Q30 7 30 10V200Z$/);
    });

    it('keeps the smallest value visible', async () => {
      const { root } = await render((h) => {
        h.categories.set(['Jan']);
        h.series.set([
          { name: 'Tiny', values: [1] },
          { name: 'Large', values: [2999] },
        ]);
      });
      expect(paths(root)[0]![1]).toMatch(/^M\d+ 200V199Q/);
    });

    it('never shows more than six series', async () => {
      const { root, texts } = await render((h) =>
        h.series.set(
          Array.from({ length: 8 }, (_, i) => ({ name: `S${i + 1}`, values: [1, 1, 1] })),
        ),
      );
      expect(texts('.pn-chart-legend-name')).toEqual(['S1', 'S2', 'S3', 'S4', 'S5', 'S6']);
      expect(
        root.querySelector('.pn-barchart-col')?.querySelectorAll('.pn-barchart-seg'),
      ).toHaveLength(6);
    });

    it('counts negative and missing values as zero', async () => {
      const { root, texts } = await render((h) => h.series.set([{ name: 'S', values: [-5, NaN] }]));
      expect(paths(root)).toHaveLength(0);
      expect(texts('tbody td')).toEqual(['0', '0', '0']);
      expect(texts('.pn-chart-tick').slice(0, 2)).toEqual(['0', '1']);
    });

    it('emphasises the highlighted category, all others are muted', async () => {
      const { root, host, fixture } = await render((h) => h.highlight.set(1));
      const colours = () => paths(root).map((p) => p[0]?.split(' ')[1]);
      expect(colours()).toEqual(['pn-chart-muted', 'pn-chart-s1', 'pn-chart-muted']);
      host.highlight.set(7);
      await fixture.whenStable();
      expect(colours()).toEqual(['pn-chart-s1', 'pn-chart-s1', 'pn-chart-s1']);
      host.highlight.set(0);
      host.series.set(STACK);
      await fixture.whenStable();
      expect(root.querySelector('.pn-chart-muted')).toBeNull();
    });
  });

  it('has a legend below the chart from two series on', async () => {
    const { root, plot, host, fixture, texts } = await render();
    expect(root.querySelector('.pn-chart-legend')).toBeNull();
    host.series.set(STACK);
    await fixture.whenStable();
    const legend = root.querySelector('ul.pn-chart-legend')!;
    expect(plot.compareDocumentPosition(legend)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    // The legend of the reference sits above the plot, with the space below it; here it has to be above. jsdom
    // computes no var() inside margin, so the test looks for the last rule that sets it (both weigh one class).
    const margins = Array.from(document.styleSheets)
      .flatMap((sheet) => Array.from(sheet.cssRules))
      .filter((r): r is CSSStyleRule => r instanceof CSSStyleRule && legend.matches(r.selectorText))
      .map((r) => /(?:^|[{;\s])margin:\s*([^;}]+)/.exec(r.cssText)?.[1]?.trim())
      .filter(Boolean);
    expect(margins.at(-1)).toBe('var(--space-3) 0 0');
    expect(texts('.pn-chart-legend-name')).toEqual(['Rent', 'Food']);
    expect(
      Array.from(legend.querySelectorAll('.pn-chart-swatch'), (s) => [
        s.className,
        s.getAttribute('aria-hidden'),
      ]),
    ).toEqual([
      ['pn-chart-swatch pn-chart-s1', 'true'],
      ['pn-chart-swatch pn-chart-s2', 'true'],
    ]);
  });

  describe('horizontal', () => {
    const ranking = (h: Host) => {
      h.horizontal.set(true);
      h.categories.set(['Supermarket', 'Cafe', 'Nothing']);
      h.series.set([{ name: 'Spending', values: [40, 10, 0] }, ...STACK]);
    };

    it('shows one series as rows with the value at the bar, in the given order', async () => {
      const { root, plot, texts } = await render(ranking);
      expect(root.querySelector('svg')).toBeNull();
      expect(root.querySelector('.pn-chart-legend')).toBeNull();
      expect(root.querySelector('.pn-barchart-rows')?.getAttribute('aria-hidden')).toBe('true');
      expect(texts('.pn-barchart-name')).toEqual(['Supermarket', 'Cafe', 'Nothing']);
      expect(texts('.pn-barchart-value')).toEqual(['40', '10', '0']);
      expect(plot.style.height).toBe('');
    });

    it('scales the bars to the largest value and leaves out a bar at zero', async () => {
      const { root } = await render(ranking);
      const bars = Array.from(root.querySelectorAll<HTMLElement>('.pn-barchart-hbar'));
      expect(bars).toHaveLength(2);
      expect(bars[0]!.className).toBe('pn-barchart-hbar pn-chart-s1');
      // value column: 2 digits at 13 px → 16 + 10
      expect(bars[0]!.style.width).toBe('calc(100% - 26px)');
      expect(bars[1]!.style.width).toBe('calc(25% - 6.5px)'); // a quarter of that
    });

    it('gives all names one column of at most 40 % of the width', async () => {
      const { root, host, fixture } = await render(ranking);
      const widths = () =>
        Array.from(root.querySelectorAll<HTMLElement>('.pn-barchart-name'), (n) => n.style.width);
      expect(widths()).toEqual(['111px', '111px', '111px']); // 11 characters at 15 px + 12
      host.categories.set(['A very long category name indeed', 'B', 'C']);
      await fixture.whenStable();
      expect(widths()).toEqual(['160px', '160px', '160px']);
    });

    it('is read with the up and down arrow keys', async () => {
      const { root, plot, key, at, texts } = await render(ranking);
      expect(plot.getAttribute('aria-label')).toBe('Single values: up and down arrow keys');
      await key('ArrowDown');
      await key('ArrowDown');
      expect(at()).toBe('Cafe');
      expect(texts('.pn-chart-tip-value')).toEqual(['10']);
      expect(dimmed(root, '.pn-barchart-row')).toEqual([true, false, true]);
      await key('ArrowUp');
      expect(at()).toBe('Supermarket');
    });

    it('picks the nearest row; the readout sits above it, or below without room', async () => {
      const { root, pointer, at, tipPosition } = await render(ranking);
      root.querySelectorAll<HTMLElement>('.pn-barchart-row').forEach((row, i) => {
        row.getBoundingClientRect = () => new DOMRect(0, i * 60, 400, 20);
        Object.defineProperty(row, 'offsetTop', { value: i * 60 });
        Object.defineProperty(row, 'offsetHeight', { value: 20 });
      });
      await pointer('pointermove', { clientY: 125 });
      expect(at()).toBe('Nothing');
      expect(tipPosition()).toEqual(['111px', '76px']); // 120 − 40 − 4
      await pointer('pointermove', { clientY: 0 });
      expect(tipPosition()).toEqual(['111px', '24px']); // 0 + 20 + 4
    });

    it('moves the readout inward when it would leave the chart on the right', async () => {
      vi.restoreAllMocks();
      stubLayout(150);
      const { key, tipPosition } = await render(ranking);
      await key('ArrowDown');
      expect(tipPosition()[0]).toBe('50px'); // 150 − 100, the names end at 60
    });
  });

  describe('readout', () => {
    it('is in the tab order as a named group', async () => {
      const { plot } = await render();
      expect(plot.getAttribute('tabindex')).toBe('0');
      expect(plot.getAttribute('role')).toBe('group');
      expect(plot.getAttribute('aria-label')).toBe('Single values: left and right arrow keys');
    });

    it('walks with the arrow keys, Home and End, and stops at the ends', async () => {
      const { key, at, tip } = await render();
      expect(tip()).toBeNull();
      const steps = [
        ['ArrowRight', 'Jan'],
        ['ArrowRight', 'Feb'],
        ['End', 'Mar'],
        ['ArrowRight', 'Mar'],
        ['ArrowLeft', 'Feb'],
        ['Home', 'Jan'],
        ['ArrowLeft', 'Jan'],
      ] as const;
      for (const [k, category] of steps) {
        expect((await key(k)).defaultPrevented).toBe(true);
        expect(at()).toBe(category);
      }
    });

    it('reaches the last of any number of categories', async () => {
      const { key, at } = await render((h) => h.categories.set(['Q1', 'Q2', 'Q3', 'Q4', 'Q5']));
      await key('End');
      expect(at()).toBe('Q5');
    });

    it('starts at the last category with the left arrow key', async () => {
      const { key, at } = await render();
      await key('ArrowLeft');
      expect(at()).toBe('Mar');
    });

    it('leaves up, down, other keys and shortcuts alone', async () => {
      const { key, tip } = await render();
      expect((await key('ArrowDown')).defaultPrevented).toBe(false);
      expect((await key('Enter')).defaultPrevented).toBe(false);
      for (const modifier of ['altKey', 'ctrlKey', 'metaKey']) {
        expect((await key('ArrowLeft', { [modifier]: true })).defaultPrevented).toBe(false);
      }
      expect(tip()).toBeNull();
    });

    it('closes with Escape first and only then lets Escape through', async () => {
      const { key, tip } = await render();
      const outer = vi.fn();
      document.addEventListener('keydown', outer);
      await key('ArrowRight');
      await key('Escape');
      expect(tip()).toBeNull();
      expect(outer).not.toHaveBeenCalled();
      await key('Escape');
      expect(outer).toHaveBeenCalledTimes(1);
      document.removeEventListener('keydown', outer);
    });

    it('shows every series and the total, hidden from screen readers', async () => {
      const { key, tip, texts } = await render((h) => h.series.set(STACK));
      await key('End');
      expect(tip()?.getAttribute('aria-hidden')).toBe('true');
      expect(texts('.pn-chart-tip-value')).toEqual(['5', '1,000.5', '1,005.5']);
      expect(texts('.pn-chart-tip-label')).toEqual(['Rent', 'Food', 'Total']);
      expect(Array.from(tip()!.querySelectorAll('.pn-chart-tip-key'), (k) => k.className)).toEqual([
        'pn-chart-tip-key pn-chart-s1',
        'pn-chart-tip-key pn-chart-s2',
      ]);
    });

    it('announces the active category for the keyboard only', async () => {
      const { key, pointer, live } = await render((h) => h.series.set(STACK));
      expect(live()).toBe('');
      await key('ArrowRight');
      expect(live()).toBe('Jan: Rent 10, Food 20, Total 30');
      await pointer('pointermove', { clientX: 390 });
      expect(live()).toBe('');
    });

    it('takes the whole slot as hit target and dims the other columns', async () => {
      const { root, pointer, at } = await render();
      await pointer('pointermove', { clientX: 158 });
      expect(at()).toBe('Feb');
      expect(dimmed(root, '.pn-barchart-col')).toEqual([true, false, true]);
    });

    it('sits beside the column and flips to the other side at the edge', async () => {
      const { key, tipPosition } = await render();
      await key('Home');
      expect(tipPosition()).toEqual(['105px', '136px']);
      await key('End');
      expect(tipPosition()).toEqual(['217px', '7px']);
    });

    it('does not reach below the axis', async () => {
      const { key, tipPosition } = await render((h) =>
        h.series.set([{ name: 'S', values: [0, 20, 30] }]),
      );
      await key('Home');
      expect(tipPosition()[1]).toBe('160px'); // axis at 200 − 40
    });

    it('moves inward when neither side of the column has room', async () => {
      vi.restoreAllMocks();
      stubLayout(150);
      const { key, tipPosition } = await render();
      await key('ArrowRight');
      await key('ArrowRight');
      // column from 74 to 98, centred readout: 86 − 50
      expect(tipPosition()[0]).toBe('36px');
    });

    it('goes when the mouse leaves but stays after a touch until a tap outside', async () => {
      const { root, pointer, tip } = await render();
      await pointer('pointermove', { clientX: 30 });
      expect(tip()).not.toBeNull();
      await pointer('pointerleave');
      expect(tip()).toBeNull();
      await pointer('pointerdown', { clientX: 30, pointerType: 'touch' });
      await pointer('pointerleave', { pointerType: 'touch' });
      expect(tip()).not.toBeNull();
      await pointer('pointerdown', {}, root.parentElement!.querySelector('.outside')!);
      expect(tip()).toBeNull();
    });

    it('goes when the focus leaves', async () => {
      const { fixture, plot, key, tip } = await render();
      plot.focus();
      await key('ArrowRight');
      expect(tip()).not.toBeNull();
      plot.blur();
      await fixture.whenStable();
      expect(tip()).toBeNull();
    });

    it('goes when its category is gone', async () => {
      const { fixture, host, key, at, tip } = await render();
      await key('End');
      expect(at()).toBe('Mar');
      host.categories.set(['Jan']);
      await fixture.whenStable();
      expect(tip()).toBeNull();
    });
  });

  it('gives screen readers every value as a table', async () => {
    const { root, texts } = await render((h) => h.series.set(STACK));
    expect(root.querySelector('.pn-chart-sr > table.pn-chart-table')).not.toBeNull();
    expect(texts('caption')).toEqual(['Spending per month']);
    expect(texts('th[scope=col]')).toEqual(['Rent', 'Food']);
    expect(texts('th[scope=row]')).toEqual(['Jan', 'Feb', 'Mar']);
    expect(texts('tbody td')).toEqual(['10', '20', '0', '5', '5', '1,000.5']);
  });

  describe('language and format', () => {
    it('uses German texts and numbers', async () => {
      const { plot, key, live, texts } = await render((h) => h.series.set(STACK), 'de');
      expect(plot.getAttribute('aria-label')).toBe('Einzelne Werte: Pfeiltasten links und rechts');
      await key('End');
      expect(live()).toBe('Mar: Rent 5, Food 1.000,5, Gesamt 1.005,5');
      expect(texts('.pn-chart-tick')).toContain('1.000');
    });

    it('names the keys of the ranking in German', async () => {
      const { plot } = await render((h) => h.horizontal.set(true), 'de');
      expect(plot.getAttribute('aria-label')).toBe('Einzelne Werte: Pfeiltasten auf und ab');
    });

    it('uses the given format for axis, readout and table', async () => {
      const { key, texts } = await render((h) => h.format.set((v) => `€${v}`));
      await key('Home');
      expect(texts('.pn-chart-tick').slice(0, 4)).toEqual(['€0', '€10', '€20', '€30']);
      expect(texts('.pn-chart-tip-value')).toEqual(['€10']);
      expect(texts('tbody td')).toEqual(['€10', '€20', '€30']);
    });

    it('passes only the value to the format, so its optional parameters keep their default', async () => {
      const { host, fixture, texts } = await render((h) =>
        h.format.set((v: number, digits = 2) => v.toFixed(digits)),
      );
      expect(texts('.pn-chart-tick').slice(0, 4)).toEqual(['0.00', '10.00', '20.00', '30.00']);
      host.horizontal.set(true);
      await fixture.whenStable();
      expect(texts('.pn-barchart-value')).toEqual(['10.00', '20.00', '30.00']);
    });

    it('follows a language switch while the readout is open', async () => {
      const { fixture, plot, key, live, texts } = await render((h) => h.series.set(STACK));
      await key('End');
      TestBed.inject(PnI18n).setLang('de');
      await fixture.whenStable();
      expect(plot.getAttribute('aria-label')).toBe('Einzelne Werte: Pfeiltasten links und rechts');
      expect(live()).toBe('Mar: Rent 5, Food 1.000,5, Gesamt 1.005,5');
      expect(texts('.pn-chart-tip-value')).toEqual(['5', '1.000,5', '1.005,5']);
      expect(texts('tbody td').at(-1)).toBe('1.000,5');
    });
  });

  it.each([
    ['en', 'No data'],
    ['de', 'Keine Daten'],
  ] as const)('says when there is no data and is not focusable (%s)', async (lang, text) => {
    const { root, plot, texts, key, pointer, tip } = await render((h) => h.series.set([]), lang);
    expect(texts('.pn-chart-empty')).toEqual([text]);
    expect(plot.style.height).toBe('220px');
    for (const a of ['tabindex', 'role', 'aria-label']) expect(plot.hasAttribute(a)).toBe(false);
    await key('ArrowRight');
    await pointer('pointermove', { clientX: 100 });
    expect(tip()).toBeNull();
    expect(root.querySelector('table, [aria-live], svg')).toBeNull();
  });
});
