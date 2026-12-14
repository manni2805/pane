import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import type { PnMaterial } from '@manni2805/pane/core';
import { PnSidebar, type PnNavItem, type PnNavSection } from './sidebar.component';

const HOME: PnNavItem = { value: 'home', label: 'Home', icon: 'home' };
const INBOX: PnNavItem = { value: 'inbox', label: 'Inbox', icon: 'mail', badge: 12 };
const HELP: PnNavItem = { value: 'help', label: 'Help', icon: 'help', href: '#help' };

@Component({
  imports: [PnSidebar],
  template: `<pn-sidebar
    class="app-own"
    [items]="items"
    [sections]="sections()"
    [(value)]="value"
    [collapsed]="collapsed()"
    [material]="material()"
    [label]="label()"
    [header]="header()"
  >
    @if (slots()) {
      <i pnHeader class="mark">P</i>
    }
    @if (slots()) {
      <b pnHeader>Pane</b>
    }
    @if (slots()) {
      <span pnFooter class="account">Account</span>
    }
  </pn-sidebar>`,
})
class Host {
  readonly items = [HOME, INBOX, HELP];
  readonly sections = signal<PnNavSection[] | undefined>(undefined);
  readonly value = signal<string | undefined>('home');
  readonly collapsed = signal<boolean | string | undefined>(undefined);
  readonly material = signal<PnMaterial | undefined>(undefined);
  readonly label = signal<string | undefined>(undefined);
  readonly header = signal<string | undefined>(undefined);
  readonly slots = signal(false);
}

@Component({
  imports: [PnSidebar],
  template: `<pn-sidebar [items]="items" collapsed footer="Signed in" />`,
})
class StaticHost {
  readonly items = [HOME];
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  const nav = fixture.nativeElement.querySelector('pn-sidebar') as HTMLElement;
  const items = () => Array.from(nav.querySelectorAll<HTMLElement>('.pn-sidebar-item'));
  const update = async (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    await fixture.whenStable();
  };
  const shown = (selector: string) => {
    const el = nav.querySelector(selector);
    return !!el && getComputedStyle(el).display !== 'none';
  };
  const lang = (l: 'de' | 'en') => update(() => TestBed.inject(PnI18n).setLang(l));
  return { nav, items, update, shown, lang, host: fixture.componentInstance };
}

const current = (items: HTMLElement[]) => items.map((t) => t.getAttribute('aria-current'));

describe('PnSidebar', () => {
  // PnI18n.setLang() writes <html lang>; leave the document as it was for the next spec.
  const initialLang = document.documentElement.lang;
  afterEach(() => {
    document.documentElement.lang = initialLang;
    document.body.innerHTML = '';
  });

  it('is a glass navigation and takes the material', async () => {
    const { nav, update } = setup();
    expect(nav.getAttribute('role')).toBe('navigation');
    expect(Array.from(nav.classList).sort()).toEqual(['app-own', 'pn-glass', 'pn-sidebar']);
    await update((h) => h.material.set('thick'));
    expect(nav.classList).toContain('pn-glass-thick');
  });

  it('is named in the language of the page or by its label', async () => {
    const { nav, update, lang } = setup();
    await lang('en');
    expect(nav.getAttribute('aria-label')).toBe('Main navigation');
    await lang('de');
    expect(nav.getAttribute('aria-label')).toBe('Hauptnavigation');
    await update((h) => h.label.set('Settings'));
    expect(nav.getAttribute('aria-label')).toBe('Settings');
  });

  it('leaves the form to the AppShell by default; collapsed fixes rail or full', async () => {
    const { nav, update } = setup();
    await update((h) => h.collapsed.set(true));
    expect(nav.classList).toContain('pn-sidebar-rail');
    expect(nav.classList).not.toContain('pn-sidebar-full');
    await update((h) => h.collapsed.set('false'));
    expect(nav.classList).not.toContain('pn-sidebar-rail');
    expect(nav.classList).toContain('pn-sidebar-full');
    await update((h) => h.collapsed.set(undefined));
    expect(nav.classList).not.toContain('pn-sidebar-rail');
    expect(nav.classList).not.toContain('pn-sidebar-full');
  });

  it('accepts collapsed as a plain attribute and footer as text', () => {
    const fixture = TestBed.createComponent(StaticHost);
    fixture.detectChanges();
    const nav = fixture.nativeElement.querySelector('pn-sidebar') as HTMLElement;
    expect(nav.classList).toContain('pn-sidebar-rail');
    expect(nav.querySelector('.pn-sidebar-foot')?.textContent?.trim()).toBe('Signed in');
  });

  describe('entries', () => {
    it('are buttons, or links with href, with icon, label and badge', () => {
      const { items } = setup();
      expect(items().map((i) => i.tagName)).toEqual(['BUTTON', 'BUTTON', 'A']);
      expect(items()[0]?.getAttribute('type')).toBe('button');
      expect(items()[2]?.getAttribute('href')).toBe('#help');
      expect(items().map((i) => i.querySelector('.pn-sidebar-label')?.textContent)).toEqual([
        'Home',
        'Inbox',
        'Help',
      ]);
      expect(items().map((i) => i.querySelector('path')?.getAttribute('d'))).toEqual([
        PN_ICON_PATHS.home,
        PN_ICON_PATHS.mail,
        PN_ICON_PATHS.help,
      ]);
      expect(items().map((i) => i.querySelector('.pn-sidebar-badge')?.textContent)).toEqual([
        undefined,
        '12',
        undefined,
      ]);
    });

    it('carry data-label for the bubble of the rail', () => {
      const { items } = setup();
      expect(items().map((i) => i.getAttribute('data-label'))).toEqual(['Home', 'Inbox', 'Help']);
    });

    it('leave out those with desktop: false, and a section that has nothing left', async () => {
      const { nav, items, update } = setup();
      await update((h) =>
        h.sections.set([
          { title: 'Plan', items: [HOME, { ...INBOX, desktop: false }] },
          { title: 'Phone', items: [{ ...HELP, desktop: false }] },
        ]),
      );
      expect(items().map((i) => i.getAttribute('data-label'))).toEqual(['Home']);
      expect(nav.querySelectorAll('.pn-sidebar-section')).toHaveLength(1);
    });
  });

  describe('selection', () => {
    it('marks the active entry with aria-current and switches on click', async () => {
      const { items, host, update } = setup();
      expect(current(items())).toEqual(['page', null, null]);
      await update(() => items()[1]?.click());
      expect(host.value()).toBe('inbox');
      expect(current(items())).toEqual([null, 'page', null]);
      await update(() => items()[2]?.click());
      expect(host.value()).toBe('help');
    });

    it('starts with the first entry while there is no value', async () => {
      const { items, update } = setup();
      await update((h) => h.value.set(undefined));
      expect(current(items())).toEqual(['page', null, null]);
    });

    it('stays where it is when a link is opened in a new tab', async () => {
      const { items, host, update } = setup();
      expect(items()).toHaveLength(3);
      await update(() =>
        items()[2]?.dispatchEvent(
          new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }),
        ),
      );
      expect(host.value()).toBe('home');
    });
  });

  it('groups sections under their title and leaves a section without title ungrouped', async () => {
    const { nav, update } = setup();
    await update((h) => h.sections.set([{ items: [HOME] }, { title: 'More', items: [INBOX] }]));
    const sections = Array.from(nav.querySelectorAll('.pn-sidebar-section'));
    expect(sections.map((s) => s.getAttribute('role'))).toEqual([null, 'group']);
    expect(sections.map((s) => s.getAttribute('aria-label'))).toEqual([null, 'More']);
    expect(sections[0]?.querySelector('.pn-sidebar-title')).toBeNull();
    const title = sections[1]?.querySelector('.pn-sidebar-title');
    expect(title?.textContent).toBe('More');
    expect(title?.getAttribute('aria-hidden')).toBe('true');
  });

  it('shows header and footer only when they have content', async () => {
    const { nav, shown, update } = setup();
    expect(shown('.pn-sidebar-head')).toBe(false);
    expect(shown('.pn-sidebar-foot')).toBe(false);
    await update((h) => h.slots.set(true));
    expect(shown('.pn-sidebar-head')).toBe(true);
    expect(shown('.pn-sidebar-foot')).toBe(true);
    // Direct children: the rail keeps only the first one.
    expect(nav.querySelector('.pn-sidebar-head')?.firstElementChild?.className).toBe('mark');
    expect(nav.querySelector('.pn-sidebar-head')?.children).toHaveLength(2);
    expect(nav.querySelector('.pn-sidebar-foot > .account')).not.toBeNull();
    await update((h) => {
      h.slots.set(false);
      h.header.set('Pane');
    });
    expect(shown('.pn-sidebar-head')).toBe(true);
    expect(nav.querySelector('.pn-sidebar-head')?.textContent?.trim()).toBe('Pane');
  });
});
