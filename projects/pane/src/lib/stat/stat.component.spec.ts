import { Component, Directive, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import { PnStat, type PnStatDeltaTone } from './stat.component';

@Component({
  imports: [PnStat],
  template: `<pn-stat class="mine" [label]="label()" [hint]="hint()" [deltaTone]="tone()">
    <span pnValue>{{ value() }}</span>
    @if (delta(); as text) {
      <ng-container ngProjectAs="[pnDelta]">{{ text }}</ng-container>
    }
  </pn-stat>`,
})
class Host {
  readonly label = signal('Expenses');
  readonly value = signal('€1,284.50');
  readonly hint = signal<string | undefined>(undefined);
  readonly tone = signal<PnStatDeltaTone>('neutral');
  readonly delta = signal('');
}

@Component({
  imports: [PnStat],
  template: `<pn-stat>
    <em pnLabel>Balance</em>
    <button type="button" pnValue class="own" (click)="clicks = clicks + 1">€1.50</button>
    <span pnDelta>12% less</span>
    <a pnHint href="#october">than October</a>
  </pn-stat>`,
})
class SlotHost {
  clicks = 0;
}

@Component({
  imports: [PnStat],
  template: `<pn-stat label="Distance">
    <span pnValue><b>4.2</b> km</span>
  </pn-stat>`,
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class RichHost {}

@Component({
  imports: [PnStat],
  template: `<pn-stat label="Balance"><ng-container pnValue>€1.50</ng-container></pn-stat>
    <pn-stat label="Scoped"><span pnValue>€2.50</span></pn-stat>`,
  styles: 'span { color: inherit; }',
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class ScopedHost {}

@Component({
  imports: [PnStat],
  template: '<pn-stat label="Balance"><span pnHint>in November</span></pn-stat>',
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class HintHost {}

@Directive({ selector: '[pnTestHint]', host: { '(click)': 'clicked = true' } })
class TestHint {
  clicked = false;
}

@Component({
  imports: [PnStat, TestHint],
  template: `<pn-stat label="Directive"><span pnValue pnTestHint>€1.50</span></pn-stat>
    <pn-stat label="Button"><button pnValue (click)="clicks = clicks + 1">€2.50</button></pn-stat>
    <pn-stat label="Emphasis"><em pnValue>€3.50</em></pn-stat>`,
})
class ElementHost {
  readonly hint = viewChild.required(TestHint);
  clicks = 0;
}

function render(lang: 'de' | 'en' = 'en', change?: (h: Host) => void) {
  TestBed.inject(PnI18n).setLang(lang);
  const fixture = TestBed.createComponent(Host);
  change?.(fixture.componentInstance);
  fixture.detectChanges();
  const host = fixture.nativeElement.querySelector('pn-stat') as HTMLElement;
  const update = (next: (h: Host) => void) => {
    next(fixture.componentInstance);
    fixture.detectChanges();
  };
  return { host, update };
}

const text = (root: Element, selector: string) => root.querySelector(selector)?.textContent?.trim();

describe('PnStat', () => {
  const initialLang = document.documentElement.lang;
  afterEach(() => {
    document.documentElement.lang = initialLang;
    vi.unstubAllGlobals();
  });

  it('is a card with the label before the value and no footer', () => {
    const { host } = render();
    expect([...host.classList].sort()).toEqual(['mine', 'pn-card', 'pn-stat']);
    expect([...host.children].map((c) => c.className)).toEqual(['pn-stat-label', 'pn-stat-value']);
    expect(text(host, '.pn-stat-label')).toBe('Expenses');
    expect(text(host, '.pn-stat-value')).toBe('€1,284.50');
  });

  it.each([
    ['en', '€1,284.50', '.50'],
    ['de', '1.284,50 €', ',50 €'],
  ] as const)('puts a text value into Amount (%s %s)', (lang, value, cents) => {
    const { host } = render(lang, (h) => h.value.set(value));
    expect(host.querySelectorAll('.pn-stat-value > pn-amount.pn-amt-lg')).toHaveLength(1);
    expect(text(host, '.pn-amt-minor')).toBe(cents);
    expect(text(host, '.pn-stat-value')).toBe(value);
  });

  it('follows a changed value', () => {
    const { host, update } = render();
    update((h) => h.value.set('€99.95'));
    expect(text(host, '.pn-stat-value')).toBe('€99.95');
    expect(text(host, '.pn-amt-minor')).toBe('.95');
    update((h) => h.value.set('4.2 km'));
    expect(text(host, '.pn-stat-value')).toBe('4.2 km');
    expect(host.querySelector('.pn-amt-minor')).toBeNull();
  });

  it('puts a text value into Amount from an ng-container and under scoped styles', () => {
    TestBed.inject(PnI18n).setLang('en');
    const fixture = TestBed.createComponent(ScopedHost);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect([...el.querySelectorAll('.pn-amt-minor')].map((m) => m.textContent)).toEqual([
      '.50',
      '.50',
    ]);
  });

  it('leaves a value with markup unchanged', () => {
    const fixture = TestBed.createComponent(RichHost);
    fixture.detectChanges();
    const value = (fixture.nativeElement as HTMLElement).querySelector('.pn-stat-value');
    expect(value?.querySelector('pn-amount')).toBeNull();
    expect(value?.querySelector('b')?.textContent).toBe('4.2');
    expect(value?.textContent?.trim()).toBe('4.2 km');
  });

  it('keeps an element with a directive or with a meaning of its own', () => {
    const fixture = TestBed.createComponent(ElementHost);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLElement>('.pn-stat-value > span')?.click();
    expect(fixture.componentInstance.hint().clicked).toBe(true);
    el.querySelector<HTMLElement>('.pn-stat-value > button')?.click();
    expect(fixture.componentInstance.clicks).toBe(1);
    expect(text(el, '.pn-stat-value > em')).toBe('€3.50');
  });

  it('shows the change as a badge whose tone says whether it is good', () => {
    const { host, update } = render('en', (h) => h.delta.set('12% less'));
    const badge = () => host.querySelector('.pn-stat-foot > pn-badge');
    expect(badge()?.className).toBe('pn-badge');
    expect(badge()?.textContent?.trim()).toBe('12% less');
    update((h) => h.tone.set('success'));
    expect(badge()?.className).toBe('pn-badge pn-badge-success');
    expect(badge()?.querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS.check);
    expect(host.querySelector('.pn-stat-hint')).toBeNull();
    update((h) => h.delta.set(''));
    expect(host.querySelector('.pn-stat-foot')).toBeNull();
  });

  it('shows the hint without a change', () => {
    const { host, update } = render('en', (h) => h.hint.set('in November'));
    expect(text(host, '.pn-stat-foot > .pn-stat-hint')).toBe('in November');
    expect(host.querySelector('pn-badge')).toBeNull();
    update((h) => h.hint.set(undefined));
    expect(host.querySelector('.pn-stat-foot')).toBeNull();
  });

  it('shows a hint that comes only as a slot', () => {
    const fixture = TestBed.createComponent(HintHost);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(text(el, '.pn-stat-foot > .pn-stat-hint')).toBe('in November');
    expect(el.querySelector('pn-badge')).toBeNull();
  });

  it('reads its slots on the server, where no render hooks run', () => {
    vi.stubGlobal('ngServerMode', true);
    const fixture = TestBed.createComponent(SlotHost);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(text(el, '.pn-stat-value > button.own')).toBe('€1.50');
    expect(text(el, '.pn-stat-foot > pn-badge')).toBe('12% less');
    expect(text(el, '.pn-stat-foot > .pn-stat-hint')).toBe('than October');
  });

  it('takes every part as a slot and keeps elements of the app', () => {
    const fixture = TestBed.createComponent(SlotHost);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(text(el, '.pn-stat-label > em')).toBe('Balance');
    expect(text(el, '.pn-stat-foot > pn-badge')).toBe('12% less');
    expect(text(el, '.pn-stat-foot > .pn-stat-hint > a')).toBe('than October');
    // An element with attributes of its own is not a plain string: it keeps its class and listeners.
    const value = el.querySelector<HTMLElement>('.pn-stat-value > button.own');
    value?.click();
    expect(fixture.componentInstance.clicks).toBe(1);
  });
});
