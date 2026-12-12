import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnI18n } from '../i18n/pn-i18n';
import type { PnNavItem, PnNavSection } from '../sidebar/sidebar.component';
import type { PnMaterial } from '@manni2805/pane/core';
import { PnAppShell } from './app-shell.component';

const item = (value: string, more: Partial<PnNavItem> = {}): PnNavItem => ({
  value,
  label: value,
  icon: 'home',
  ...more,
});
const ITEMS = [
  item('home'),
  item('bookings', { badge: 3 }),
  item('reports', { mobile: false }),
  item('budget'),
  item('search', { desktop: false }),
  item('goals'),
  item('settings'),
];

@Component({
  imports: [PnAppShell],
  template: `<pn-app-shell
    class="app-own"
    [items]="items()"
    [sections]="sections()"
    [(value)]="value"
    [collapsed]="collapsed()"
    [material]="material()"
    [bleed]="bleed()"
    [label]="label()"
    [header]="header()"
    [footer]="footer()"
  >
    @if (slots()) {
      <i pnHeader class="mark">P</i>
    }
    @if (slots()) {
      <span pnFooter class="account">Account</span>
    }
    <article>Content</article>
  </pn-app-shell>`,
})
class Host {
  readonly items = signal(ITEMS);
  readonly sections = signal<PnNavSection[] | undefined>(undefined);
  readonly value = signal<string | undefined>(undefined);
  readonly collapsed = signal<boolean | undefined>(undefined);
  readonly material = signal<PnMaterial | undefined>(undefined);
  readonly bleed = signal(false);
  readonly label = signal<string | undefined>(undefined);
  readonly header = signal<string | undefined>(undefined);
  readonly footer = signal<string | undefined>(undefined);
  readonly slots = signal(false);
}

@Component({
  imports: [PnAppShell],
  template: `<pn-app-shell [items]="items" collapsed bleed />`,
})
class StaticHost {
  readonly items = ITEMS;
}

function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  const shell = fixture.nativeElement.querySelector('pn-app-shell') as HTMLElement;
  const find = (selector: string) => shell.querySelector<HTMLElement>(selector)!;
  const entries = () => Array.from(shell.querySelectorAll<HTMLElement>('.pn-sidebar-item'));
  const tabs = () => Array.from(shell.querySelectorAll<HTMLElement>('.pn-tab'));
  const update = async (change: (h: T) => void) => {
    change(fixture.componentInstance);
    await fixture.whenStable();
  };
  return { shell, find, entries, tabs, update, host: fixture.componentInstance };
}

const names = (entries: HTMLElement[]) =>
  entries.map((e) => e.querySelector('.pn-sidebar-label, .pn-tab-label')?.textContent);
const current = (entries: HTMLElement[]) =>
  names(entries.filter((e) => e.getAttribute('aria-current') === 'page'));

describe('PnAppShell', () => {
  // PnI18n.setLang() writes <html lang>; leave the document as it was for the next spec.
  const initialLang = document.documentElement.lang;
  afterEach(() => {
    document.documentElement.lang = initialLang;
    document.body.innerHTML = '';
  });

  it('frames the content with a side bar and a tab bar', () => {
    const { shell, find } = setup(Host);
    expect(Array.from(shell.classList).sort()).toEqual(['app-own', 'pn-shell']);
    expect(Array.from(shell.children, (c) => `${c.localName}.${c.className}`)).toEqual([
      'div.pn-shell-side',
      'main.pn-shell-main',
      'div.pn-shell-tabs',
    ]);
    expect(find('.pn-shell-side > .pn-sidebar')).not.toBeNull();
    expect(find('.pn-shell-tabs > .pn-tabbar')).not.toBeNull();
    expect(find('main > .pn-shell-inner > article').textContent).toBe('Content');
  });

  it('shows desktop entries in the side bar and the first five mobile ones in the tab bar', () => {
    const { entries, tabs } = setup(Host);
    expect(names(entries())).toEqual([
      'home',
      'bookings',
      'reports',
      'budget',
      'goals',
      'settings',
    ]);
    expect(names(tabs())).toEqual(['home', 'bookings', 'budget', 'search', 'goals']);
    expect(tabs()[1]?.querySelector('.pn-tab-count')?.textContent).toBe('3');
  });

  it('takes sections in place of items and joins them for the tab bar', async () => {
    const { find, entries, tabs, update } = setup(Host);
    await update((h) =>
      h.sections.set([
        { items: [item('start')] },
        { title: 'Manage', items: [item('files'), item('help', { mobile: false })] },
      ]),
    );
    expect(names(entries())).toEqual(['start', 'files', 'help']);
    expect(find('.pn-sidebar-title').textContent).toBe('Manage');
    expect(names(tabs())).toEqual(['start', 'files']);
    expect(current(tabs())).toEqual(['start']);
  });

  it('marks the first entry without a value, in both the same', async () => {
    const { entries, tabs, update } = setup(Host);
    expect([current(entries()), current(tabs())]).toEqual([['home'], ['home']]);
    // The first entry may be missing in one of them; the other must not mark a different one.
    await update((h) => h.items.set([item('reports', { mobile: false }), item('home')]));
    expect([current(entries()), current(tabs())]).toEqual([['reports'], []]);
    await update((h) => h.sections.set([{ items: [] }, { items: [item('files')] }]));
    expect([current(entries()), current(tabs())]).toEqual([['files'], ['files']]);
  });

  it('navigates from both and keeps them in step', async () => {
    const { entries, tabs, update, host } = setup(Host);
    await update(() => entries()[5]!.click());
    expect(host.value()).toBe('settings');
    expect([current(entries()), current(tabs())]).toEqual([['settings'], []]);
    await update(() => tabs()[2]!.click());
    expect(host.value()).toBe('budget');
    expect([current(entries()), current(tabs())]).toEqual([['budget'], ['budget']]);
    await update((h) => h.value.set('goals'));
    expect([current(entries()), current(tabs())]).toEqual([['goals'], ['goals']]);
  });

  it('lets the width of the window decide about the rail until collapsed is set', async () => {
    const { find, update } = setup(Host);
    const form = () => /pn-sidebar-(rail|full)/.exec(find('.pn-sidebar').className)?.[1];
    expect(form()).toBeUndefined();
    await update((h) => h.collapsed.set(true));
    expect(form()).toBe('rail');
    await update((h) => h.collapsed.set(false));
    expect(form()).toBe('full');
  });

  it('accepts collapsed and bleed as attributes', () => {
    const { find } = setup(StaticHost);
    expect(find('.pn-sidebar').classList).toContain('pn-sidebar-rail');
    expect(find('main').className).toBe('pn-shell-main pn-shell-bleed');
  });

  it('passes on the material and runs edge to edge only with bleed', async () => {
    const { find, update } = setup(Host);
    expect(find('main').className).toBe('pn-shell-main');
    await update((h) => {
      h.material.set('thick');
      h.bleed.set(true);
    });
    expect(find('main').classList).toContain('pn-shell-bleed');
    expect(find('.pn-sidebar').classList).toContain('pn-glass-thick');
    expect(find('.pn-tabbar').classList).toContain('pn-glass-thick');
  });

  it('puts header and footer into the side bar, as text or as elements', async () => {
    const { find, update } = setup(Host);
    const display = (selector: string) => getComputedStyle(find(selector)).display;
    expect([display('.pn-sidebar-head'), display('.pn-sidebar-foot')]).toEqual(['none', 'none']);
    await update((h) => {
      h.header.set('Pane');
      h.footer.set('Household');
    });
    expect(find('.pn-sidebar-head').textContent).toBe('Pane');
    expect(find('.pn-sidebar-foot').textContent).toBe('Household');
    await update((h) => {
      h.header.set(undefined);
      h.footer.set(undefined);
      h.slots.set(true);
    });
    // Direct children: the rail hides everything but the first one.
    expect(find('.pn-sidebar-head > .mark').textContent).toBe('P');
    expect(find('.pn-sidebar-foot > .account').textContent).toBe('Account');
    expect(find('.pn-shell-inner').textContent?.trim()).toBe('Content');
  });

  it('names both navigations in the language of the page or by its label', async () => {
    const { find, update } = setup(Host);
    const labels = () =>
      ['.pn-sidebar', '.pn-tabbar'].map((s) => find(s).getAttribute('aria-label'));
    await update(() => TestBed.inject(PnI18n).setLang('en'));
    expect(labels()).toEqual(['Main navigation', 'Main navigation']);
    await update(() => TestBed.inject(PnI18n).setLang('de'));
    expect(labels()).toEqual(['Hauptnavigation', 'Hauptnavigation']);
    await update((h) => h.label.set('Areas'));
    expect(labels()).toEqual(['Areas', 'Areas']);
  });
});
