import { Component, PLATFORM_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import { PnPaletteSwitch, type PnPalette } from './palette-switch.component';

const KEY = 'pane-palette-spec';

@Component({
  imports: [PnPaletteSwitch],
  template: `<pn-palette-switch
    [value]="value()"
    [defaultValue]="defaultValue()"
    [storageKey]="storageKey()"
    [header]="header()"
    [title]="title()"
    [apply]="apply()"
    (valueChange)="changes.push($event)"
  />`,
})
class Host {
  readonly value = signal<PnPalette | undefined>(undefined);
  readonly defaultValue = signal<PnPalette | undefined>(undefined);
  readonly storageKey = signal<string | undefined>(undefined);
  readonly header = signal<string | undefined>(undefined);
  readonly title = signal<string | undefined>(undefined);
  readonly apply = signal(true);
  readonly changes: (PnPalette | undefined)[] = [];
}

@Component({
  imports: [PnPaletteSwitch],
  template: `<pn-palette-switch [(value)]="value"><b pnHeader>Appearance</b></pn-palette-switch>`,
})
class ModelHost {
  readonly value = signal<PnPalette | undefined>('soft');
}

const root = document.documentElement;
const attribute = () => root.getAttribute('data-palette');

describe('PnPaletteSwitch', () => {
  // The component writes to <html> and to the storage; leave both as they were for the next spec.
  const initialLang = root.lang;
  const initialPalette = attribute();
  beforeEach(() => {
    root.lang = 'en';
    root.removeAttribute('data-palette');
    localStorage.removeItem(KEY);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    root.lang = initialLang;
    if (initialPalette === null) root.removeAttribute('data-palette');
    else root.setAttribute('data-palette', initialPalette);
    localStorage.removeItem(KEY);
    document.body.innerHTML = '';
  });

  async function setup<T>(type: new () => T, prepare?: (h: T) => void) {
    const fixture = TestBed.createComponent(type);
    prepare?.(fixture.componentInstance);
    fixture.autoDetectChanges();
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement.querySelector('pn-palette-switch') as HTMLElement;
    const button = el.querySelector('button')!;
    const on = () => button.getAttribute('aria-checked');
    const update = async (change: (h: T) => void) => {
      change(fixture.componentInstance);
      await fixture.whenStable();
    };
    const click = () => update(() => button.click());
    return { fixture, el, button, on, update, click, host: fixture.componentInstance };
  }

  it('is a list row with the switch, the note and six colour dots', async () => {
    const { el, button } = await setup(Host);
    expect(el.className).toBe('pn-palette');
    expect(getComputedStyle(el).display).toBe('block');
    expect(el.querySelectorAll('.pn-list-body [role=listitem]')).toHaveLength(1);
    expect(el.querySelector('.pn-row-title')?.textContent).toBe('Softer chart colours');
    expect(el.querySelector('.pn-row-icon path')?.getAttribute('d')).toBe(PN_ICON_PATHS.eye);
    expect(button.getAttribute('role')).toBe('switch');
    expect(button.getAttribute('aria-label')).toBe('Softer chart colours');
    const sub = el.querySelector('.pn-row-sub')!;
    expect(sub.textContent?.trim()).toBe('Lower contrast');
    const dots = sub.querySelector(':scope > .pn-palette-dots')!;
    expect(dots.getAttribute('aria-hidden')).toBe('true');
    expect(
      Array.from(dots.querySelectorAll<HTMLElement>('.pn-palette-dot'), (d) => d.style.background),
    ).toEqual([1, 2, 3, 4, 5, 6].map((n) => `var(--data-${n})`));
  });

  it('follows the language of the page and takes its own title and header', async () => {
    const { el, button, update } = await setup(Host);
    await update(() => TestBed.inject(PnI18n).setLang('de'));
    expect(button.getAttribute('aria-label')).toBe('Weichere Diagrammfarben');
    expect(el.querySelector('.pn-row-sub')?.textContent?.trim()).toBe('Schwächerer Kontrast');
    await update((h) => {
      h.title.set('Sanfte Farben');
      h.header.set('Darstellung');
    });
    expect(el.querySelector('.pn-row-title')?.textContent).toBe('Sanfte Farben');
    expect(button.getAttribute('aria-label')).toBe('Sanfte Farben');
    expect(el.querySelector('.pn-list-head')?.textContent).toBe('Darstellung');
    expect(el.hasAttribute('title')).toBe(false);
  });

  it('is off by default and switches the attribute on <html>', async () => {
    const { on, click, host } = await setup(Host);
    expect(on()).toBe('false');
    expect(attribute()).toBeNull();
    expect(host.changes).toEqual([]);
    await click();
    expect([on(), attribute()]).toEqual(['true', 'soft']);
    await click();
    expect([on(), attribute()]).toEqual(['false', null]);
    expect(host.changes).toEqual(['soft', 'standard']);
  });

  it('works with two-way binding and a rich header', async () => {
    const { el, on, click, update, host } = await setup(ModelHost);
    expect(el.querySelector('.pn-list-head > b')?.textContent).toBe('Appearance');
    expect([on(), attribute()]).toEqual(['true', 'soft']);
    await click();
    expect(host.value()).toBe('standard');
    await update((h) => h.value.set('soft'));
    expect([on(), attribute()]).toEqual(['true', 'soft']);
  });

  describe('start', () => {
    it('reads the attribute first', async () => {
      root.setAttribute('data-palette', 'soft');
      const { on, host } = await setup(Host, (h) => h.defaultValue.set('standard'));
      expect([on(), attribute()]).toEqual(['true', 'soft']);
      expect(host.changes).toEqual([]);
    });

    it('then the storage, then the default', async () => {
      localStorage.setItem(KEY, 'soft');
      const stored = await setup(Host, (h) => h.storageKey.set(KEY));
      expect([stored.on(), attribute()]).toEqual(['true', 'soft']);
      stored.fixture.destroy();
      root.removeAttribute('data-palette');
      localStorage.setItem(KEY, 'standard');
      const chosen = await setup(Host, (h) => {
        h.storageKey.set(KEY);
        h.defaultValue.set('soft');
      });
      expect([chosen.on(), attribute()]).toEqual(['false', null]);
      chosen.fixture.destroy();
      localStorage.removeItem(KEY);
      const byDefault = await setup(Host, (h) => h.defaultValue.set('soft'));
      expect([byDefault.on(), attribute()]).toEqual(['true', 'soft']);
    });

    it('ignores unknown entries', async () => {
      root.setAttribute('data-palette', 'neon');
      localStorage.setItem(KEY, 'constructor');
      const { on } = await setup(Host, (h) => h.storageKey.set(KEY));
      expect([on(), attribute()]).toEqual(['false', null]);
    });

    it('prefers a given value over everything', async () => {
      root.setAttribute('data-palette', 'soft');
      localStorage.setItem(KEY, 'soft');
      const { on } = await setup(Host, (h) => {
        h.storageKey.set(KEY);
        h.value.set('standard');
      });
      expect([on(), attribute(), localStorage.getItem(KEY)]).toEqual(['false', null, null]);
    });

    it('treats an unknown value of the app as standard', async () => {
      const { on } = await setup(Host, (h) => {
        h.storageKey.set(KEY);
        h.value.set('neon' as PnPalette);
      });
      expect([on(), attribute(), localStorage.getItem(KEY)]).toEqual(['false', null, null]);
    });
  });

  describe('storage', () => {
    it('remembers the choice, the default without an entry', async () => {
      const { click } = await setup(Host, (h) => h.storageKey.set(KEY));
      expect(localStorage.getItem(KEY)).toBeNull();
      await click();
      expect(localStorage.getItem(KEY)).toBe('soft');
      await click();
      expect(localStorage.getItem(KEY)).toBeNull();
    });

    it('stores standard when the default is soft, so that the choice wins next time', async () => {
      const { click } = await setup(Host, (h) => {
        h.storageKey.set(KEY);
        h.defaultValue.set('soft');
      });
      await click();
      expect(localStorage.getItem(KEY)).toBe('standard');
    });

    it('still switches when the storage is blocked', async () => {
      const blocked = () => {
        throw new Error('blocked');
      };
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
      vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(blocked);
      const { on, click } = await setup(Host, (h) => h.storageKey.set(KEY));
      await click();
      expect([on(), attribute()]).toEqual(['true', 'soft']);
      expect(Storage.prototype.getItem).toHaveBeenCalled();
      expect(Storage.prototype.setItem).toHaveBeenCalled();
    });

    it('still switches when the browser refuses the storage itself', async () => {
      vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
        throw new DOMException('denied', 'SecurityError');
      });
      const { on, click } = await setup(Host, (h) => h.storageKey.set(KEY));
      await click();
      expect([on(), attribute()]).toEqual(['true', 'soft']);
    });

    it('is left alone on the server', async () => {
      const read = vi.spyOn(Storage.prototype, 'getItem');
      const write = vi.spyOn(Storage.prototype, 'removeItem');
      TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
      const { on } = await setup(Host, (h) => h.storageKey.set(KEY));
      expect(on()).toBe('false');
      expect(read).not.toHaveBeenCalled();
      expect(write).not.toHaveBeenCalled();
    });
  });

  it('only reports with apply false', async () => {
    const { on, click, host } = await setup(Host, (h) => {
      h.apply.set(false);
      h.storageKey.set(KEY);
    });
    await click();
    expect(host.changes).toEqual(['soft']);
    expect([on(), attribute(), localStorage.getItem(KEY)]).toEqual(['true', null, null]);
  });
});
