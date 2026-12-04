import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import { PnPagination } from './pagination.component';

@Component({
  imports: [PnPagination],
  template: `<pn-pagination
    class="app-own"
    [(page)]="page"
    [count]="count()"
    [siblings]="siblings()"
    [label]="label()"
    (pageChange)="changes.push($event)"
  />`,
})
class Host {
  readonly page = signal(1);
  readonly count = signal<number | string>(12);
  readonly siblings = signal<number | string | undefined>(1);
  readonly label = signal<string | undefined>(undefined);
  readonly changes: number[] = [];
}

function setup(page = 1, count: number | string = 12, siblings: number | string = 1) {
  const fixture = TestBed.createComponent(Host);
  const host = fixture.componentInstance;
  host.page.set(page);
  host.count.set(count);
  host.siblings.set(siblings);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  const nav = fixture.nativeElement.querySelector('pn-pagination') as HTMLElement;
  const texts = () =>
    Array.from(nav.querySelectorAll('.pn-page-num, .pn-page-gap'), (el) =>
      el.textContent?.trim(),
    ).join(' ');
  const button = (n: number) =>
    Array.from(nav.querySelectorAll<HTMLButtonElement>('.pn-page-num')).find(
      (b) => b.textContent?.trim() === String(n),
    );
  const arrows = () => Array.from(nav.querySelectorAll<HTMLButtonElement>('.pn-page-arrow'));
  const status = () => nav.querySelector('.pn-page-status');
  const update = async (change: (h: Host) => void) => {
    change(host);
    await fixture.whenStable();
  };
  const lang = (l: 'de' | 'en') => update(() => TestBed.inject(PnI18n).setLang(l));
  return { nav, texts, button, arrows, status, update, lang, host };
}

describe('PnPagination', () => {
  // PnI18n.setLang() writes <html lang>; leave the document as it was for the next spec.
  const initialLang = document.documentElement.lang;
  afterEach(() => {
    document.documentElement.lang = initialLang;
    document.body.innerHTML = '';
  });

  it('is a navigation with the class of components.css', () => {
    const { nav } = setup();
    expect(nav.getAttribute('role')).toBe('navigation');
    expect(Array.from(nav.classList).sort()).toEqual(['app-own', 'pn-page']);
  });

  it.each([
    [1, 12, 1, '1 2 3 4 5 … 12'],
    [4, 12, 1, '1 2 3 4 5 … 12'],
    [5, 12, 1, '1 … 4 5 6 … 12'],
    [9, 12, 1, '1 … 8 9 10 11 12'],
    [12, 12, 1, '1 … 8 9 10 11 12'],
    [6, 12, 2, '1 … 4 5 6 7 8 … 12'],
    [6, 12, 0, '1 … 6 … 12'],
    [3, 7, 1, '1 2 3 4 5 6 7'],
  ])('page %i of %i with %i siblings shows %s', (page, count, siblings, expected) => {
    expect(setup(page, count, siblings).texts()).toBe(expected);
  });

  it('hides the gaps from assistive technology', () => {
    const { nav } = setup(6);
    const gaps = Array.from(nav.querySelectorAll('.pn-page-gap'));
    expect(gaps.map((g) => g.getAttribute('aria-hidden'))).toEqual(['true', 'true']);
  });

  it('marks the current page', async () => {
    const { button, update } = setup(2);
    expect(button(2)?.getAttribute('aria-current')).toBe('page');
    expect(button(1)?.hasAttribute('aria-current')).toBe(false);
    await update((h) => h.page.set(3));
    expect(button(2)?.hasAttribute('aria-current')).toBe(false);
    expect(button(3)?.getAttribute('aria-current')).toBe('page');
  });

  it('changes the page with numbers and arrows and reports each change once', async () => {
    const { button, arrows, update, host } = setup(1);
    await update(() => button(4)?.click());
    await update(() => arrows()[1]?.click());
    await update(() => arrows()[0]?.click());
    await update(() => button(4)?.click()); // already there
    expect(host.changes).toEqual([4, 5, 4]);
    expect(host.page()).toBe(4);
  });

  it('keeps the focus on a page button that moves in the row', async () => {
    const { button, update } = setup(1);
    const five = button(5);
    expect(five).toBeDefined();
    five?.focus();
    await update(() => five?.click());
    expect(button(5)).toBe(five);
    expect(document.activeElement).toBe(five);
  });

  it('disables the arrow at the start and at the end', async () => {
    const { arrows, update } = setup(1);
    expect(arrows().map((a) => a.disabled)).toEqual([true, false]);
    await update((h) => h.page.set(6));
    expect(arrows().map((a) => a.disabled)).toEqual([false, false]);
    await update((h) => h.page.set(12));
    expect(arrows().map((a) => a.disabled)).toEqual([false, true]);
  });

  it('draws the chevrons and uses plain buttons that do not submit a form', () => {
    const { nav, arrows } = setup();
    expect(arrows().map((a) => a.querySelector('path')?.getAttribute('d'))).toEqual([
      PN_ICON_PATHS['chevron-left'],
      PN_ICON_PATHS['chevron-right'],
    ]);
    const types = Array.from(nav.querySelectorAll('button'), (b) => b.getAttribute('type'));
    expect(new Set(types)).toEqual(new Set(['button']));
  });

  it('keeps page, count and siblings in range', async () => {
    const { arrows, button, status, lang, host } = setup(99, '3', '-2');
    await lang('en');
    expect(button(3)?.getAttribute('aria-current')).toBe('page');
    expect(arrows()[1]?.disabled).toBe(true);
    expect(status()?.textContent?.trim()).toBe('Page 3 of 3');
    button(3)?.click(); // the shown page is already current
    expect(host.changes).toEqual([]);
  });

  it('shows one sibling while siblings is undefined', async () => {
    const { texts, update } = setup(6);
    await update((h) => h.siblings.set(undefined));
    expect(texts()).toBe('1 … 5 6 7 … 12');
  });

  it('shows one page for a count that is not a number', async () => {
    const { texts, status, lang } = setup(0, 'x', 'x');
    await lang('en');
    expect(texts()).toBe('1');
    expect(status()?.textContent?.trim()).toBe('Page 1 of 1');
  });

  it('speaks German and English and takes a label', async () => {
    const { nav, arrows, button, status, lang, update } = setup(2);
    const names = () => [
      nav.getAttribute('aria-label'),
      ...arrows().map((a) => a.getAttribute('aria-label')),
      button(2)?.getAttribute('aria-label'),
      status()?.textContent?.trim(),
    ];
    await lang('en');
    expect(names()).toEqual(['Pages', 'Previous page', 'Next page', 'Page 2', 'Page 2 of 12']);
    await lang('de');
    expect(names()).toEqual([
      'Seiten',
      'Vorherige Seite',
      'Nächste Seite',
      'Seite 2',
      'Seite 2 von 12',
    ]);
    expect(status()?.getAttribute('aria-live')).toBe('polite');
    await update((h) => h.label.set('Pages of the bookings'));
    expect(nav.getAttribute('aria-label')).toBe('Pages of the bookings');
  });
});
