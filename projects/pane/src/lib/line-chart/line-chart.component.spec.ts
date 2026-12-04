import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnI18n } from '../i18n/pn-i18n';
import { PnLineChart, type PnLineChartSeries } from './line-chart.component';

@Component({
  imports: [PnLineChart],
  template: `<pn-line-chart
    [categories]="categories()"
    [series]="series()"
    [label]="label()"
    [format]="format()"
    [height]="height()"
    [area]="area()"
    [surface]="surface()"
  />`,
})
class Host {
  readonly categories = signal(['Jan', 'Feb', 'Mar']);
  readonly series = signal<PnLineChartSeries[]>([{ name: 'Balance', values: [0, 50, 100] }]);
  readonly label = signal('Balance per month');
  readonly format = signal<((value: number) => string) | undefined>(undefined);
  readonly height = signal<number | string>(220);
  readonly area = signal(false);
  readonly surface = signal<'surface' | 'bg'>('surface');
}

const TWO: PnLineChartSeries[] = [
  { name: 'Income', values: [100, 50, null] },
  { name: 'Spending', values: [0, 75.5, 100] },
];
const GAPS: PnLineChartSeries[] = [{ name: 'S', values: [100, 100, null, 50, null, 100] }];

/** jsdom has no layout: a 400 px wide chart, a readout of 100 × 40 px, text measured as 0.6 em per character. */
function stubLayout() {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(400);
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
  const root = (fixture.nativeElement as HTMLElement).querySelector('pn-line-chart') as HTMLElement;
  const plot = root.querySelector('.pn-chart-plot') as HTMLElement;
  const texts = (selector: string) =>
    Array.from(root.querySelectorAll(selector), (e) => e.textContent?.trim());
  const lines = () =>
    Array.from(root.querySelectorAll('.pn-linechart-line'), (e) => [
      e.parentElement?.getAttribute('class'),
      e.getAttribute('d'),
    ]);
  const circles = (selector: string) =>
    Array.from(root.querySelectorAll(selector), (e) =>
      ['class', 'cx', 'cy', 'r'].map((a) => e.getAttribute(a)).join(' '),
    );
  const key = async (k: string) => {
    const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true });
    plot.dispatchEvent(e);
    await fixture.whenStable();
    return e;
  };
  const point = async (clientX: number) => {
    plot.dispatchEvent(
      new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX }),
    );
    await fixture.whenStable();
  };
  const tip = () => root.querySelector<HTMLElement>('.pn-chart-tip');
  const live = () => root.querySelector('[aria-live]')?.textContent?.trim();
  const host = fixture.componentInstance;
  return { fixture, host, root, plot, texts, lines, circles, key, point, tip, live };
}

describe('PnLineChart', () => {
  const initialLang = document.documentElement.lang;
  beforeEach(() => stubLayout());
  afterEach(() => {
    vi.restoreAllMocks();
    document.documentElement.lang = initialLang;
  });

  it('is a figure named by the label', async () => {
    const { root, host, fixture } = await render();
    expect(root.getAttribute('role')).toBe('figure');
    expect(root.getAttribute('aria-label')).toBe('Balance per month');
    expect([...root.classList].sort()).toEqual(['pn-chart', 'pn-linechart']);
    host.surface.set('bg');
    await fixture.whenStable();
    expect(root.classList).toContain('pn-chart-bg');
  });

  it('is as wide as its box and 220 px high; height takes an attribute string', async () => {
    const { root, plot, host, fixture } = await render();
    const svg = () => root.querySelector('.pn-chart-plot > svg')!;
    expect([svg().getAttribute('width'), svg().getAttribute('height')]).toEqual(['400', '220']);
    expect(svg().getAttribute('aria-hidden')).toBe('true');
    host.height.set('160');
    await fixture.whenStable();
    expect(svg().getAttribute('height')).toBe('160');
    expect(plot.style.height).toBe('160px');
  });

  it('draws the line in data-1 and a dot on the last value', async () => {
    const { lines, circles } = await render();
    expect(lines()).toEqual([['pn-chart-s1', 'M34 200L213 103.5L392 7']]);
    expect(circles('.pn-linechart-dot')).toEqual(['pn-linechart-dot pn-chart-s1 392 7 5']);
  });

  it('labels one axis that contains zero, and all points in time that fit', async () => {
    const { root, texts } = await render();
    expect(texts('.pn-chart-tick')).toEqual(['0', '50', '100', 'Jan', 'Feb', 'Mar']);
    expect(root.querySelectorAll('.pn-chart-grid')).toHaveLength(3);
  });

  it('always keeps the first and the last point in time', async () => {
    const { texts } = await render((h) => {
      h.categories.set(Array.from({ length: 32 }, (_, i) => `Day ${i + 1}`));
      h.series.set([{ name: 'S', values: Array.from({ length: 32 }, (_, i) => i) }]);
    });
    const days = texts('.pn-chart-tick').filter((t) => t?.startsWith('Day'));
    expect(days[0]).toBe('Day 1');
    expect(days.at(-1)).toBe('Day 32');
    expect(days.length).toBeLessThan(12);
  });

  it('cuts long names so that the first and the last one fit side by side', async () => {
    const long = 'A point in time with a very long name indeed';
    const { texts } = await render((h) => h.categories.set([long, 'Feb', long]));
    const [first, last] = texts('.pn-chart-tick').slice(3);
    expect(first).toMatch(/^A point in time.*…$/);
    expect(last).toBe(first);
  });

  it('shows negative values below zero', async () => {
    const { texts, lines } = await render((h) =>
      h.series.set([{ name: 'S', values: [-50, 0, 50] }]),
    );
    expect(texts('.pn-chart-tick').slice(0, 3)).toEqual(['-50', '0', '50']);
    expect(lines()[0]![1]).toMatch(/^M[\d.]+ 200L[\d.]+ 103.5L[\d.]+ 7$/);
  });

  it('interrupts the line at a missing value and turns a lone value into a point', async () => {
    const { lines, circles } = await render((h) => {
      h.categories.set(['A', 'B', 'C', 'D', 'E', 'F']);
      h.series.set(GAPS);
    });
    expect(lines()[0]![1]).toBe('M34 7L105.6 7M248.8 103.5M392 7');
    expect(circles('.pn-linechart-point')).toEqual(['pn-linechart-point 248.8 103.5 3']);
    expect(circles('.pn-linechart-dot')).toEqual(['pn-linechart-dot pn-chart-s1 392 7 5']);
  });

  it('puts the end dot on the last value that exists', async () => {
    const { circles } = await render((h) => h.series.set(TWO));
    expect(circles('.pn-linechart-dot')).toEqual([
      'pn-linechart-dot pn-chart-s1 213 103.5 5',
      'pn-linechart-dot pn-chart-s2 392 7 5',
    ]);
  });

  it('fills the area of a single series down to zero, one shape per unbroken run', async () => {
    const { root, host, fixture } = await render((h) => h.area.set(true));
    const areas = () =>
      Array.from(root.querySelectorAll('.pn-linechart-area'), (a) => a.getAttribute('d'));
    expect(areas()).toEqual(['M34 200L213 103.5L392 7L392 200L34 200Z']);
    host.categories.set(['A', 'B', 'C', 'D', 'E', 'F']);
    host.series.set(GAPS);
    await fixture.whenStable();
    expect(areas()).toEqual(['M34 7L105.6 7L105.6 200L34 200Z']);
    host.categories.set(['A', 'B', 'C']);
    host.series.set([{ name: 'S', values: [50, 0, -50] }]);
    await fixture.whenStable();
    // the axis runs from -50 to 50: zero is in the middle, not at the lower edge
    expect(areas()[0]).toMatch(/L392 103\.5L[\d.]+ 103\.5Z$/);
    host.series.set(TWO);
    await fixture.whenStable();
    expect(areas()).toEqual([]);
  });

  it('colours up to six series in the fixed order', async () => {
    const { lines } = await render((h) =>
      h.series.set(Array.from({ length: 7 }, (_, i) => ({ name: `S${i}`, values: [i, i, i] }))),
    );
    expect(lines().map((l) => l[0])).toEqual([1, 2, 3, 4, 5, 6].map((n) => `pn-chart-s${n}`));
  });

  it('has a legend with line swatches below the chart from two series on', async () => {
    const { root, plot, host, fixture, texts } = await render();
    expect(root.querySelector('.pn-chart-legend')).toBeNull();
    host.series.set(TWO);
    await fixture.whenStable();
    const legend = root.querySelector('ul.pn-chart-legend.pn-chart-legend-line')!;
    expect(plot.compareDocumentPosition(legend)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(texts('.pn-chart-legend-name')).toEqual(['Income', 'Spending']);
  });

  it('reads a point in time with the arrow keys: crosshair, dots, readout', async () => {
    const { root, plot, key, circles, texts, tip } = await render((h) => h.series.set(TWO));
    expect(plot.getAttribute('tabindex')).toBe('0');
    expect(plot.getAttribute('role')).toBe('group');
    expect(plot.getAttribute('aria-label')).toBe('Single values: left and right arrow keys');
    expect(root.querySelector('.pn-linechart-active')).toBeNull();
    await key('ArrowRight');
    await key('ArrowRight');
    const cross = root.querySelector('.pn-linechart-cross')!;
    expect(['x1', 'x2', 'y1', 'y2'].map((a) => cross.getAttribute(a))).toEqual([
      '213.5',
      '213.5',
      '7',
      '200',
    ]);
    expect(circles('.pn-linechart-active .pn-linechart-dot')).toHaveLength(2);
    expect(texts('.pn-chart-tip-title')).toEqual(['Feb']);
    expect(texts('.pn-chart-tip-value')).toEqual(['50', '75.5']);
    expect(texts('.pn-chart-tip-label')).toEqual(['Income', 'Spending']);
    expect([tip()?.style.left, tip()?.style.top]).toEqual(['221px', '7px']);
    await key('Escape');
    expect(tip()).toBeNull();
  });

  it('does not use the up and down arrow keys', async () => {
    const { key, tip } = await render();
    expect((await key('ArrowDown')).defaultPrevented).toBe(false);
    expect(tip()).toBeNull();
  });

  it.each([
    ['en', 'Mar: Income no value, Spending 100'],
    ['de', 'Mar: Income kein Wert, Spending 100'],
  ] as const)('reads a missing value as such (%s)', async (lang, said) => {
    const { key, circles, texts, live } = await render((h) => h.series.set(TWO), lang);
    await key('End');
    expect(texts('.pn-chart-tip-value')).toEqual(['–', '100']);
    expect(circles('.pn-linechart-active .pn-linechart-dot')).toHaveLength(1);
    expect(live()).toBe(said);
  });

  it('picks the nearest point in time under the pointer', async () => {
    const { point, texts, live } = await render();
    await point(120);
    expect(texts('.pn-chart-tip-title')).toEqual(['Jan']);
    await point(130);
    expect(texts('.pn-chart-tip-title')).toEqual(['Feb']);
    await point(900);
    expect(texts('.pn-chart-tip-title')).toEqual(['Mar']);
    expect(live()).toBe('');
  });

  it('centres a single point in time', async () => {
    const { circles, point, texts } = await render((h) => {
      h.categories.set(['Jan']);
      h.series.set([{ name: 'S', values: [1000] }]);
    });
    // axis “1,000”: 33 + 8 → 41; plot from 47 to 392
    expect(circles('.pn-linechart-dot')).toEqual(['pn-linechart-dot pn-chart-s1 219.5 7 5']);
    await point(0);
    expect(texts('.pn-chart-tip-title')).toEqual(['Jan']);
  });

  it('gives screen readers every value as a table', async () => {
    const { texts } = await render((h) => h.series.set(TWO), 'de');
    expect(texts('caption')).toEqual(['Balance per month']);
    expect(texts('th[scope=col]')).toEqual(['Income', 'Spending']);
    expect(texts('th[scope=row]')).toEqual(['Jan', 'Feb', 'Mar']);
    expect(texts('tbody td')).toEqual(['100', '0', '50', '75,5', 'kein Wert', '100']);
  });

  it('formats numbers in the language, also after a switch, or with the given format', async () => {
    const { texts, host, fixture } = await render((h) =>
      h.series.set([{ name: 'S', values: [0, 1500, 2000] }]),
    );
    expect(texts('.pn-chart-tick').slice(0, 3)).toEqual(['0', '1,000', '2,000']);
    TestBed.inject(PnI18n).setLang('de');
    await fixture.whenStable();
    expect(texts('.pn-chart-tick').slice(0, 3)).toEqual(['0', '1.000', '2.000']);
    host.format.set((v) => `${v / 1000}k`);
    await fixture.whenStable();
    expect(texts('.pn-chart-tick').slice(0, 3)).toEqual(['0k', '1k', '2k']);
    expect(texts('tbody td')).toEqual(['0k', '1.5k', '2k']);
  });

  it('passes only the value to the format, so its optional parameters keep their default', async () => {
    const { texts } = await render((h) =>
      h.format.set((v: number, digits = 2) => v.toFixed(digits)),
    );
    expect(texts('.pn-chart-tick').slice(0, 3)).toEqual(['0.00', '50.00', '100.00']);
  });

  it.each([
    ['en', 'No data'],
    ['de', 'Keine Daten'],
  ] as const)('says when there is no data and is not focusable (%s)', async (lang, text) => {
    const { root, plot, texts, point, tip } = await render((h) => h.categories.set([]), lang);
    expect(texts('.pn-chart-empty')).toEqual([text]);
    for (const a of ['tabindex', 'role', 'aria-label']) expect(plot.hasAttribute(a)).toBe(false);
    await point(100);
    expect(tip()).toBeNull();
    expect(root.querySelector('table, [aria-live], svg')).toBeNull();
  });
});
