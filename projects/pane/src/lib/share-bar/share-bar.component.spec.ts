import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnI18n } from '../i18n/pn-i18n';
import { PnShareBar, type PnShareBarPart } from './share-bar.component';

@Component({
  imports: [PnShareBar],
  template: `<pn-share-bar
    [parts]="parts()"
    [label]="label()"
    [format]="format()"
    [surface]="surface()"
  />`,
})
class Host {
  readonly parts = signal<PnShareBarPart[]>([
    { label: 'Rent', value: 1000 },
    { label: 'Food', value: 750.5 },
    { label: 'Travel', value: 249.5 },
  ]);
  readonly label = signal('Spending in November');
  readonly format = signal<((value: number) => string) | undefined>(undefined);
  readonly surface = signal<'surface' | 'bg'>('surface');
}

const colours = (elements: Iterable<Element>) =>
  Array.from(elements, (e) =>
    Array.from(e.classList).find((c) => /^pn-chart-(s\d|muted)$/.test(c)),
  );

function render(change: (h: Host) => void = () => {}, lang: 'de' | 'en' = 'en') {
  TestBed.inject(PnI18n).setLang(lang);
  const fixture = TestBed.createComponent(Host);
  change(fixture.componentInstance);
  fixture.detectChanges();
  const root = (fixture.nativeElement as HTMLElement).querySelector('pn-share-bar') as HTMLElement;
  const texts = (selector: string) =>
    Array.from(root.querySelectorAll(selector), (e) => e.textContent?.trim());
  const segments = () => Array.from(root.querySelectorAll<HTMLElement>('.pn-share-seg'));
  const swatches = () => colours(root.querySelectorAll('.pn-share-row .pn-chart-swatch'));
  return { fixture, root, texts, segments, swatches };
}

const many = (count: number): PnShareBarPart[] =>
  Array.from({ length: count }, (_, i) => ({ label: `P${i + 1}`, value: (i % 4) + 1 }));

describe('PnShareBar', () => {
  const initialLang = document.documentElement.lang;
  afterEach(() => (document.documentElement.lang = initialLang));

  it('is a figure named by the label', () => {
    const { root } = render();
    expect(root.getAttribute('role')).toBe('figure');
    expect(root.getAttribute('aria-label')).toBe('Spending in November');
    expect([...root.classList].sort()).toEqual(['pn-chart', 'pn-share']);
  });

  it('uses the page background for the gaps with surface="bg"', () => {
    expect(render((h) => h.surface.set('bg')).root.classList).toContain('pn-chart-bg');
  });

  it('draws one segment per part, as long as its share, hidden from screen readers', () => {
    const { root, segments } = render();
    expect(root.querySelector('.pn-share-bar')?.getAttribute('aria-hidden')).toBe('true');
    expect(segments().map((s) => Number(s.style.flexGrow))).toEqual([50, 37.525, 12.475]);
    expect(colours(segments())).toEqual(['pn-chart-s1', 'pn-chart-s2', 'pn-chart-s3']);
  });

  it('lists name, value and share of every part in the given order', () => {
    const { root, texts, swatches } = render();
    expect(root.querySelector('ul.pn-share-list')?.children).toHaveLength(3);
    expect(texts('.pn-share-name')).toEqual(['Rent', 'Food', 'Travel']);
    expect(texts('.pn-share-value')).toEqual(['1,000', '750.5', '249.5']);
    expect(texts('.pn-share-pct')).toEqual(['50%', '38%', '12%']);
    expect(swatches()).toEqual(['pn-chart-s1', 'pn-chart-s2', 'pn-chart-s3']);
  });

  it('formats numbers and shares in German', () => {
    const { texts } = render(undefined, 'de');
    expect(texts('.pn-share-value')).toEqual(['1.000', '750,5', '249,5']);
    expect(texts('.pn-share-pct')[0]).toMatch(/^50\s%$/);
  });

  it('follows a language switch at runtime', () => {
    const { fixture, texts } = render();
    TestBed.inject(PnI18n).setLang('de');
    fixture.detectChanges();
    expect(texts('.pn-share-value')[0]).toBe('1.000');
  });

  it('uses the given format for the values only', () => {
    const { texts } = render((h) => h.format.set((v) => `€${v.toFixed(2)}`));
    expect(texts('.pn-share-value')).toEqual(['€1000.00', '€750.50', '€249.50']);
    expect(texts('.pn-share-pct')[0]).toBe('50%');
  });

  it('draws nothing for a part at zero but keeps it in the list', () => {
    const { segments, texts } = render((h) =>
      h.parts.set([
        { label: 'A', value: 0 },
        { label: 'B', value: 4 },
        { label: 'C', value: -3 },
        { label: 'D', value: NaN },
      ]),
    );
    expect(colours(segments())).toEqual(['pn-chart-s2']);
    expect(texts('.pn-share-value')).toEqual(['0', '4', '0', '0']);
    expect(texts('.pn-share-pct')).toEqual(['0%', '100%', '0%', '0%']);
  });

  it('keeps six parts', () => {
    const { swatches } = render((h) => h.parts.set(many(6)));
    expect(swatches()).toEqual([1, 2, 3, 4, 5, 6].map((n) => `pn-chart-s${n}`));
  });

  it('keeps the five largest of more than six in their order and sums up the rest as “Other”', () => {
    // values 1 2 3 4 1 2 3 4: the largest five are P4 P8 P3 P7 and, of the equal ones, the earlier P2
    const { texts, swatches } = render((h) => h.parts.set(many(8)));
    expect(texts('.pn-share-name')).toEqual(['P2', 'P3', 'P4', 'P7', 'P8', 'Other']);
    expect(texts('.pn-share-value')).toEqual(['2', '3', '4', '3', '4', '4']);
    expect(swatches()).toEqual([...[1, 2, 3, 4, 5].map((n) => `pn-chart-s${n}`), 'pn-chart-muted']);
  });

  it('names the rest “Sonstige” in German', () => {
    expect(
      render((h) => h.parts.set(many(7)), 'de')
        .texts('.pn-share-name')
        .at(-1),
    ).toBe('Sonstige');
  });

  it('shows a muted part in grey, last, without using one of the six colours', () => {
    const { texts, swatches, segments } = render((h) =>
      h.parts.set([{ label: 'Unassigned', value: 9, muted: true }, ...many(6)]),
    );
    expect(texts('.pn-share-name')).toEqual(['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'Unassigned']);
    const expected = [...[1, 2, 3, 4, 5, 6].map((n) => `pn-chart-s${n}`), 'pn-chart-muted'];
    expect(swatches()).toEqual(expected);
    expect(colours(segments())).toEqual(expected);
  });

  it('does not count muted parts among the six and puts “Other” after them', () => {
    const { texts, swatches } = render((h) =>
      h.parts.set([{ label: 'Unassigned', value: 99, muted: true }, ...many(7)]),
    );
    expect(texts('.pn-share-name')).toEqual(['P2', 'P3', 'P4', 'P6', 'P7', 'Unassigned', 'Other']);
    expect(swatches().slice(5)).toEqual(['pn-chart-muted', 'pn-chart-muted']);
  });

  it('shows an empty track when everything is zero', () => {
    const { root, segments, texts } = render((h) => h.parts.set([{ label: 'A', value: 0 }]));
    expect(root.querySelector('.pn-share-bar')?.classList).toContain('pn-share-bar-empty');
    expect(segments()).toHaveLength(0);
    expect(texts('.pn-share-name')).toEqual(['A']);
  });

  it.each([
    ['en', 'No data'],
    ['de', 'Keine Daten'],
  ] as const)('says so when there are no parts (%s)', (lang, text) => {
    const { root, texts } = render((h) => h.parts.set([]), lang);
    expect(texts('.pn-chart-empty')).toEqual([text]);
    expect(root.querySelector('ul')).toBeNull();
    expect(root.querySelector('.pn-share-bar-empty')).not.toBeNull();
  });

  it('is display only: nothing is focusable', () => {
    expect(render().root.querySelector('[tabindex], button, a')).toBeNull();
  });
});
