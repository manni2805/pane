import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import type { PnMaterial } from '@manni2805/pane/core';
import { PnTabBar, type PnTabItem } from './tab-bar.component';

const ITEMS: PnTabItem[] = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'inbox', label: 'Inbox', icon: 'mail', badge: 3 },
  { value: 'me', label: 'Profile', icon: 'user' },
];

@Component({
  imports: [PnTabBar],
  template: `<pn-tab-bar
    class="app-own"
    [items]="items()"
    [(value)]="value"
    [label]="label()"
    [material]="material()"
  />`,
})
class Host {
  readonly items = signal(ITEMS);
  readonly value = signal<string | undefined>('home');
  readonly label = signal<string | undefined>(undefined);
  readonly material = signal<PnMaterial | undefined>(undefined);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  const bar = fixture.nativeElement.querySelector('pn-tab-bar') as HTMLElement;
  const tabs = () => Array.from(bar.querySelectorAll<HTMLButtonElement>('button.pn-tab'));
  const update = async (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    await fixture.whenStable();
  };
  const lang = (l: 'de' | 'en') => update(() => TestBed.inject(PnI18n).setLang(l));
  return { bar, tabs, update, lang, host: fixture.componentInstance };
}

/** Text content without the parts hidden from assistive technology: the accessible name of a tab. */
const name = (tab: HTMLElement | undefined) => {
  const copy = tab?.cloneNode(true) as HTMLElement | undefined;
  copy?.querySelectorAll('[aria-hidden=true]').forEach((el) => el.remove());
  return copy?.textContent?.trim();
};
const current = (tabs: HTMLElement[]) => tabs.map((t) => t.getAttribute('aria-current'));

describe('PnTabBar', () => {
  // PnI18n.setLang() writes <html lang>; leave the document as it was for the next spec.
  const initialLang = document.documentElement.lang;
  afterEach(() => {
    document.documentElement.lang = initialLang;
    document.body.innerHTML = '';
  });

  it('is a floating glass navigation and takes the material', async () => {
    const { bar, update } = setup();
    expect(bar.getAttribute('role')).toBe('navigation');
    expect(Array.from(bar.classList).sort()).toEqual([
      'app-own',
      'pn-float',
      'pn-glass',
      'pn-slide',
      'pn-tabbar',
    ]);
    await update((h) => h.material.set('thick'));
    expect(bar.classList).toContain('pn-glass-thick');
    expect(bar.classList).toContain('pn-slide');
  });

  it('is named in the language of the page or by its label', async () => {
    const { bar, update, lang } = setup();
    await lang('en');
    expect(bar.getAttribute('aria-label')).toBe('Main navigation');
    await lang('de');
    expect(bar.getAttribute('aria-label')).toBe('Hauptnavigation');
    await update((h) => h.label.set('Household'));
    expect(bar.getAttribute('aria-label')).toBe('Household');
  });

  it('shows icon and label of every destination', () => {
    const { tabs } = setup();
    expect(tabs().map((t) => t.querySelector('.pn-tab-label')?.textContent)).toEqual([
      'Home',
      'Inbox',
      'Profile',
    ]);
    expect(tabs().map((t) => t.querySelector('path')?.getAttribute('d'))).toEqual([
      PN_ICON_PATHS.home,
      PN_ICON_PATHS.mail,
      PN_ICON_PATHS.user,
    ]);
    expect(tabs().every((t) => t.getAttribute('type') === 'button')).toBe(true);
  });

  it('marks the active entry with aria-current and switches on click', async () => {
    const { tabs, host, update } = setup();
    expect(current(tabs())).toEqual(['page', null, null]);
    await update(() => tabs()[2]?.click());
    expect(host.value()).toBe('me');
    expect(current(tabs())).toEqual([null, null, 'page']);
  });

  it('starts with the first entry and marks none for a value that is not in the bar', async () => {
    const { tabs, bar, update } = setup();
    await update((h) => h.value.set(undefined));
    expect(current(tabs())).toEqual(['page', null, null]);
    await update((h) => h.value.set('settings'));
    expect(current(tabs())).toEqual([null, null, null]);
    expect(bar.querySelector<HTMLElement>('.pn-tab-thumb')?.style.opacity).toBe('0');
  });

  describe('counter', () => {
    it('shows the number on the icon and says it in words', async () => {
      const { tabs, lang } = setup();
      await lang('en');
      const count = tabs()[1]?.querySelector('.pn-count.pn-tab-count');
      expect(count?.textContent).toBe('3');
      expect(count?.getAttribute('aria-hidden')).toBe('true');
      expect(name(tabs()[1])).toBe('Inbox, 3 new');
      await lang('de');
      expect(name(tabs()[1])).toBe('Inbox, 3 neu');
      expect(name(tabs()[0])).toBe('Home');
    });

    it('keeps the name in the content: an aria-label would hide the visible “9+” from it (axe)', () => {
      const { tabs } = setup();
      expect(tabs().map((t) => t.hasAttribute('aria-label'))).toEqual([false, false, false]);
      const words = tabs()[1]?.querySelector('.pn-tab-sr');
      expect(words && getComputedStyle(words).position).toBe('absolute');
    });

    it('cuts at 9+, hides 0 and uses badgeLabel', async () => {
      const { tabs, update } = setup();
      await update((h) =>
        h.items.set([
          { value: 'a', label: 'A', icon: 'home', badge: 12, badgeLabel: '12 entries need action' },
          { value: 'b', label: 'B', icon: 'mail', badge: 0 },
        ]),
      );
      expect(tabs()[0]?.querySelector('.pn-count')?.textContent).toBe('9+');
      expect(name(tabs()[0])).toBe('A, 12 entries need action');
      expect(tabs()[1]?.querySelector('.pn-count')).toBeNull();
      expect(name(tabs()[1])).toBe('B');
    });

    it('creates the counter anew when the number changes, so that it pops again', async () => {
      const { tabs, update } = setup();
      const before = tabs()[1]?.querySelector('.pn-count');
      await update((h) => h.items.set(ITEMS.map((it) => (it.badge ? { ...it, badge: 4 } : it))));
      const after = tabs()[1]?.querySelector('.pn-count');
      expect(after?.textContent).toBe('4');
      expect(after).not.toBe(before);
    });
  });

  describe('sliding thumb', () => {
    /** jsdom has no layout: tabs of 100 px next to each other, 4 px inside the bar. */
    function layout(tabs: HTMLElement[]) {
      tabs.forEach((tab, i) => {
        Object.defineProperty(tab, 'offsetWidth', { configurable: true, value: 100 });
        Object.defineProperty(tab, 'offsetLeft', { configurable: true, value: 4 + i * 100 });
      });
    }
    const pointer = (target: HTMLElement, type: string, clientX: number) =>
      target.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId: 1,
          buttons: type === 'pointerup' ? 0 : 1,
          clientX,
        }),
      );

    it('sits behind the tabs, hidden from assistive technology, and follows the value', async () => {
      const { bar, tabs, update } = setup();
      layout(tabs());
      const thumb = bar.firstElementChild as HTMLElement;
      expect(thumb.className).toBe('pn-slide-thumb pn-tab-thumb');
      expect(thumb.getAttribute('aria-hidden')).toBe('true');
      await update((h) => h.value.set('me'));
      expect(thumb.style.getPropertyValue('translate')).toBe('204px');
      expect(thumb.style.opacity).toBe('1');
    });

    it('magnifies the icon under the finger, but not with reduced motion', async () => {
      const { bar, tabs, update } = setup();
      layout(tabs());
      // `.pn-slide-over > svg` in components.css misses the svg, because pn-icon is in between.
      const scale = (i: number) =>
        getComputedStyle(tabs()[i]!.querySelector('svg')!).getPropertyValue('scale');
      pointer(tabs()[0]!, 'pointerdown', 50);
      await update(() => pointer(bar, 'pointermove', 250));
      expect(scale(2)).toBe('1.08');
      expect(scale(0)).not.toBe('1.08');
      document.body.setAttribute('data-reduce-motion', '');
      const reduced = scale(2);
      document.body.removeAttribute('data-reduce-motion');
      expect(reduced).toBe('none');
      await update(() => pointer(bar, 'pointerup', 250));
      expect(scale(2)).not.toBe('1.08');
    });

    it('highlights the tab under the finger and navigates only on release', async () => {
      const { bar, tabs, host, update } = setup();
      layout(tabs());
      pointer(tabs()[0]!, 'pointerdown', 50);
      await update(() => pointer(bar, 'pointermove', 250));
      expect(tabs()[2]?.classList).toContain('pn-slide-over');
      expect(host.value()).toBe('home');
      await update(() => pointer(bar, 'pointerup', 250));
      expect(host.value()).toBe('me');
      expect(tabs()[2]?.classList).not.toContain('pn-slide-over');
    });
  });
});
