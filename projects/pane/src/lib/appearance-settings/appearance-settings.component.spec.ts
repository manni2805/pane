import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import type { PnPalette } from '../palette-switch/palette-switch.component';
import { PnAppearanceSettings, type PnAccent } from './appearance-settings.component';

const ACCENT_KEY = 'pane-accent-spec';
const PALETTE_KEY = 'pane-palette-spec';

@Component({
  imports: [PnAppearanceSettings],
  template: `<pn-appearance-settings
    [accent]="accent()"
    [palette]="palette()"
    [defaultAccent]="defaultAccent()"
    [defaultPalette]="defaultPalette()"
    [accentKey]="accentKey()"
    [paletteKey]="paletteKey()"
    [accents]="accents()"
    [header]="header()"
    [title]="title()"
    [apply]="apply()"
    (accentChange)="changes.push($event)"
    (paletteChange)="changes.push($event)"
  />`,
})
class Host {
  readonly accent = signal<PnAccent | undefined>(undefined);
  readonly palette = signal<PnPalette | undefined>(undefined);
  readonly defaultAccent = signal<PnAccent | undefined>(undefined);
  readonly defaultPalette = signal<PnPalette | undefined>(undefined);
  readonly accentKey = signal<string | undefined>(undefined);
  readonly paletteKey = signal<string | undefined>(undefined);
  readonly accents = signal<PnAccent[] | undefined>(undefined);
  readonly header = signal<string | undefined>(undefined);
  readonly title = signal<string | undefined>(undefined);
  readonly apply = signal(true);
  readonly changes: (string | undefined)[] = [];
}

@Component({
  imports: [PnAppearanceSettings],
  template: `<pn-appearance-settings [(accent)]="accent" [(palette)]="palette">
    <b pnHeader>Look</b>
  </pn-appearance-settings>`,
})
class ModelHost {
  readonly accent = signal<PnAccent | undefined>('violet');
  readonly palette = signal<PnPalette | undefined>('soft');
}

const root = document.documentElement;
const attributes = () => [root.getAttribute('data-accent'), root.getAttribute('data-palette')];

describe('PnAppearanceSettings', () => {
  // The component writes to <html> and to the storage; leave both as they were for the next spec.
  const initialLang = root.lang;
  const initial = attributes();
  const restore = (values: (string | null)[]) =>
    ['data-accent', 'data-palette'].forEach((name, i) => {
      const value = values[i] ?? null;
      if (value === null) root.removeAttribute(name);
      else root.setAttribute(name, value);
    });
  const clearStorage = () => [ACCENT_KEY, PALETTE_KEY].forEach((k) => localStorage.removeItem(k));
  beforeEach(() => {
    root.lang = 'en';
    restore([null, null]);
    clearStorage();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    root.lang = initialLang;
    restore(initial);
    clearStorage();
    document.body.innerHTML = '';
  });

  async function setup<T>(type: new () => T, prepare?: (h: T) => void) {
    const fixture = TestBed.createComponent(type);
    prepare?.(fixture.componentInstance);
    fixture.autoDetectChanges();
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement.querySelector('pn-appearance-settings') as HTMLElement;
    const group = () => el.querySelector<HTMLElement>('[role=radiogroup]')!;
    const dots = () => Array.from(el.querySelectorAll<HTMLButtonElement>('[role=radio]'));
    const toggle = el.querySelector<HTMLButtonElement>('[role=switch]')!;
    const update = async (change: (h: T) => void) => {
      change(fixture.componentInstance);
      await fixture.whenStable();
    };
    const press = async (key: string) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      await update(() => document.activeElement!.dispatchEvent(event));
      return event;
    };
    /** Names of the chosen dots, and of those in the tab order. */
    const chosen = () => names(dots().filter((d) => d.getAttribute('aria-checked') === 'true'));
    const tabStops = () => names(dots().filter((d) => d.tabIndex === 0));
    const host = fixture.componentInstance;
    return { el, group, dots, toggle, update, press, chosen, tabStops, host };
  }
  const names = (dots: HTMLElement[]) => dots.map((d) => d.getAttribute('aria-label'));

  it('is one list group: the accent first, then the softer chart colours', async () => {
    const { el, group, dots, toggle } = await setup(Host);
    expect(el.className).toBe('pn-appearance');
    expect(getComputedStyle(el).display).toBe('block');
    const rows = Array.from(el.querySelectorAll('.pn-list-body > .pn-row-item[role=listitem]'));
    expect(rows).toHaveLength(2);
    const row = rows[0]!.querySelector<HTMLElement>(':scope > .pn-row.pn-accent-row')!;
    expect(getComputedStyle(row).getPropertyValue('--pn-inset')).toBe('58px');
    expect(row.querySelector('.pn-row-icon path')?.getAttribute('d')).toBe(PN_ICON_PATHS.settings);
    const title = row.querySelector('.pn-row-title')!;
    expect(title.textContent).toBe('Accent colour');
    expect(row.querySelector('.pn-row-sub')?.textContent).toBe('Teal');
    expect(group().className).toBe('pn-accent-group');
    expect(group().getAttribute('aria-labelledby')).toBe(title.id);
    expect(title.id).not.toBe('');
    expect(names(dots())).toEqual(['Teal', 'Blue', 'Violet', 'Berry']);
    // Always the colour of its own accent, whichever is in effect.
    expect(
      dots().map((d) =>
        d.querySelector<HTMLElement>('.pn-accent-dot')!.style.getPropertyValue('--pn-accent-c'),
      ),
    ).toEqual(['petrol', 'blue', 'violet', 'berry'].map((a) => `var(--accent-${a})`));
    expect(rows[1]!.querySelector('.pn-row-title')?.textContent).toBe('Softer chart colours');
    expect(rows[1]!.querySelector('.pn-row-sub')?.textContent?.trim()).toBe('Lower contrast');
    expect(rows[1]!.querySelectorAll('.pn-palette-dot')).toHaveLength(6);
    expect(toggle.getAttribute('aria-label')).toBe('Softer chart colours');
  });

  it('follows the language of the page and takes its own title and header', async () => {
    const { el, dots, toggle, update } = await setup(Host);
    await update(() => TestBed.inject(PnI18n).setLang('de'));
    expect(names(dots())).toEqual(['Petrol', 'Blau', 'Violett', 'Beere']);
    expect(el.querySelector('.pn-row-title')?.textContent).toBe('Akzentfarbe');
    expect(el.querySelector('.pn-row-sub')?.textContent).toBe('Petrol');
    expect(toggle.getAttribute('aria-label')).toBe('Weichere Diagramme');
    await update((h) => {
      h.title.set('Farbe');
      h.header.set('Darstellung');
    });
    expect(el.querySelector('.pn-row-title')?.textContent).toBe('Farbe');
    expect(el.querySelector('.pn-list-head')?.textContent).toBe('Darstellung');
    expect(el.hasAttribute('title')).toBe(false);
  });

  it('starts with petrol and the standard colours and changes nothing on <html>', async () => {
    const { chosen, toggle, host } = await setup(Host);
    expect([chosen(), toggle.getAttribute('aria-checked')]).toEqual([['Teal'], 'false']);
    expect(attributes()).toEqual([null, null]);
    expect(host.changes).toEqual([]);
  });

  it('sets the attributes independently of each other', async () => {
    const { el, dots, chosen, toggle, update, host } = await setup(Host);
    await update(() => dots()[3]!.click());
    expect([chosen(), attributes()]).toEqual([['Berry'], ['berry', null]]);
    expect(el.querySelector('.pn-row-sub')?.textContent).toBe('Berry');
    await update(() => toggle.click());
    expect([toggle.getAttribute('aria-checked'), attributes()]).toEqual([
      'true',
      ['berry', 'soft'],
    ]);
    await update(() => dots()[0]!.click());
    expect(attributes()).toEqual([null, 'soft']);
    expect(host.changes).toEqual(['berry', 'soft', 'petrol']);
  });

  it('works with two-way binding and a rich header', async () => {
    const { el, dots, chosen, toggle, update, host } = await setup(ModelHost);
    expect(el.querySelector('.pn-list-head > b')?.textContent).toBe('Look');
    expect([chosen(), attributes()]).toEqual([['Violet'], ['violet', 'soft']]);
    await update(() => {
      dots()[1]!.click();
      toggle.click();
    });
    expect([host.accent(), host.palette()]).toEqual(['blue', 'standard']);
    await update((h) => h.accent.set('berry'));
    expect([chosen(), attributes()]).toEqual([['Berry'], ['berry', null]]);
  });

  describe('keyboard', () => {
    it('has one tab stop that follows the choice', async () => {
      const { dots, tabStops, update } = await setup(Host);
      expect(tabStops()).toEqual(['Teal']);
      await update(() => dots()[2]!.click());
      expect(tabStops()).toEqual(['Violet']);
    });

    it('chooses with the arrows, Home and End, and moves the focus along', async () => {
      const { dots, chosen, press } = await setup(Host);
      dots()[0]!.focus();
      const steps: [string, string][] = [
        ['ArrowRight', 'Blue'],
        ['ArrowDown', 'Violet'],
        ['ArrowLeft', 'Blue'],
        ['ArrowUp', 'Teal'],
        ['ArrowLeft', 'Berry'],
        ['ArrowRight', 'Teal'],
        ['End', 'Berry'],
        ['Home', 'Teal'],
      ];
      for (const [key, name] of steps) {
        const event = await press(key);
        expect([key, chosen()]).toEqual([key, [name]]);
        expect(document.activeElement?.getAttribute('aria-label')).toBe(name);
        expect(event.defaultPrevented).toBe(true);
      }
      expect((await press('Tab')).defaultPrevented).toBe(false);
      expect(chosen()).toEqual(['Teal']);
    });

    it('leaves the shortcuts of the browser alone, e.g. Alt and an arrow to go back', async () => {
      const { dots, chosen, update, host } = await setup(Host);
      dots()[0]!.focus();
      for (const modifier of ['altKey', 'ctrlKey', 'metaKey']) {
        const init = { key: 'ArrowLeft', bubbles: true, cancelable: true, [modifier]: true };
        const event = new KeyboardEvent('keydown', init);
        await update(() => dots()[0]!.dispatchEvent(event));
        expect([modifier, event.defaultPrevented, chosen()]).toEqual([modifier, false, ['Teal']]);
      }
      expect(host.changes).toEqual([]);
    });
  });

  describe('a selection of the accents', () => {
    it('shows only these, in their order, and moves within them', async () => {
      const { dots, chosen, press } = await setup(Host, (h) => h.accents.set(['petrol', 'berry']));
      expect(names(dots())).toEqual(['Teal', 'Berry']);
      dots()[0]!.focus();
      await press('ArrowRight');
      expect(chosen()).toEqual(['Berry']);
      await press('ArrowRight');
      expect(chosen()).toEqual(['Teal']);
    });

    it('can be reached when the accent in effect is not among them', async () => {
      const { el, dots, chosen, tabStops, press } = await setup(Host, (h) => {
        h.accents.set(['blue', 'berry']);
        h.accent.set('violet');
      });
      expect([chosen(), tabStops()]).toEqual([[], ['Blue']]);
      expect(el.querySelector('.pn-row-sub')?.textContent).toBe('Violet');
      dots()[0]!.focus();
      await press('ArrowRight');
      expect(chosen()).toEqual(['Berry']);
    });

    it('shows all four for an empty or unknown selection', async () => {
      const { dots, update } = await setup(Host, (h) => h.accents.set([]));
      expect(dots()).toHaveLength(4);
      await update((h) => h.accents.set(['pink' as PnAccent]));
      expect(dots()).toHaveLength(4);
    });
  });

  describe('start and storage', () => {
    it('reads the attribute first, then the storage, then the default', async () => {
      localStorage.setItem(ACCENT_KEY, 'blue');
      localStorage.setItem(PALETTE_KEY, 'soft');
      const keys = (h: Host) => {
        h.accentKey.set(ACCENT_KEY);
        h.paletteKey.set(PALETTE_KEY);
        h.defaultAccent.set('violet');
      };
      root.setAttribute('data-accent', 'berry');
      expect((await setup(Host, keys)).chosen()).toEqual(['Berry']);
      expect(attributes()).toEqual(['berry', 'soft']);
      restore([null, null]);
      localStorage.setItem(ACCENT_KEY, 'blue');
      expect((await setup(Host, keys)).chosen()).toEqual(['Blue']);
      restore([null, null]);
      clearStorage();
      expect((await setup(Host, keys)).chosen()).toEqual(['Violet']);
      expect(attributes()).toEqual(['violet', null]);
    });

    it('starts with soft colours when they are the default', async () => {
      const { toggle } = await setup(Host, (h) => h.defaultPalette.set('soft'));
      expect([toggle.getAttribute('aria-checked'), attributes()]).toEqual(['true', [null, 'soft']]);
    });

    it('remembers both choices and petrol without an entry', async () => {
      const { dots, toggle, update } = await setup(Host, (h) => {
        h.accentKey.set(ACCENT_KEY);
        h.paletteKey.set(PALETTE_KEY);
      });
      const stored = () => [ACCENT_KEY, PALETTE_KEY].map((k) => localStorage.getItem(k));
      expect(stored()).toEqual([null, null]);
      await update(() => {
        dots()[1]!.click();
        toggle.click();
      });
      expect(stored()).toEqual(['blue', 'soft']);
      await update(() => dots()[0]!.click());
      expect(stored()).toEqual([null, 'soft']);
    });

    it('stores petrol when another accent is the default', async () => {
      const { dots, update } = await setup(Host, (h) => {
        h.accentKey.set(ACCENT_KEY);
        h.defaultAccent.set('berry');
      });
      await update(() => dots()[0]!.click());
      expect([localStorage.getItem(ACCENT_KEY), attributes()[0]]).toEqual(['petrol', null]);
    });

    it('only reports with apply false', async () => {
      const { dots, toggle, chosen, update, host } = await setup(Host, (h) => {
        h.apply.set(false);
        h.accentKey.set(ACCENT_KEY);
      });
      await update(() => {
        dots()[1]!.click();
        toggle.click();
      });
      expect([host.changes, chosen()]).toEqual([['blue', 'soft'], ['Blue']]);
      expect([attributes(), localStorage.getItem(ACCENT_KEY)]).toEqual([[null, null], null]);
    });
  });
});
