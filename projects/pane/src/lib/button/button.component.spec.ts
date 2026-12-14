import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import { PnButton } from './button.component';

type Variant = 'filled' | 'glass' | 'tinted' | 'plain' | 'destructive';

@Component({
  imports: [PnButton],
  template: `<button
    pnButton
    class="app-own"
    [variant]="variant()"
    [size]="size()"
    [block]="block()"
    [loading]="loading()"
    [disabled]="disabled()"
    [icon]="icon()"
    [trailingIcon]="trailingIcon()"
    (click)="clicks = clicks + 1"
  >
    Save
  </button>`,
})
class Host {
  readonly variant = signal<Variant>('filled');
  readonly size = signal<'sm' | 'md' | 'lg'>('md');
  readonly block = signal<boolean | string>(false);
  readonly loading = signal<boolean | string>(false);
  readonly disabled = signal<boolean | string>(false);
  readonly icon = signal<string | undefined>(undefined);
  readonly trailingIcon = signal<string | undefined>(undefined);
  clicks = 0;
}

@Component({
  imports: [PnButton],
  template: `<form (submit)="$event.preventDefault(); submits = submits + 1">
    <button pnButton>Cancel</button>
    <button pnButton type="submit">Send</button>
    <button pnButton block>Full width</button>
    <button pnButton>
      <svg pnIcon class="custom" viewBox="0 0 24 24"><path d="M1 1h2" /></svg>
      Custom
    </button>
    <button pnButton type="reset">Reset</button>
    <button pnButton [loading]="loading()">
      <svg pnIcon class="custom-loading" viewBox="0 0 24 24"><path d="M1 1h2" /></svg>
      Upload
    </button>
  </form>`,
})
class StaticHost {
  submits = 0;
  readonly loading = signal(false);
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const button = () => fixture.nativeElement.querySelector('button') as HTMLButtonElement;
  const update = (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  return { fixture, button, update, host: fixture.componentInstance };
}

const classes = (el: Element) => Array.from(el.classList).sort();

describe('PnButton', () => {
  // PnI18n.setLang() writes <html lang>; leave the document as it was for the next spec.
  const initialLang = document.documentElement.lang;
  afterEach(() => (document.documentElement.lang = initialLang));

  describe('variants and classes of components.css', () => {
    it('is a filled, medium pn-btn by default and keeps the classes of the app', () => {
      const { button } = render();
      expect(classes(button())).toEqual(['app-own', 'pn-btn', 'pn-btn-filled']);
    });

    it.each([
      ['filled', ['pn-btn-filled']],
      ['glass', ['pn-btn-glass', 'pn-glass']],
      ['tinted', ['pn-btn-tinted']],
      ['plain', ['pn-btn-plain']],
      ['destructive', ['pn-btn-destructive', 'pn-glass', 'pn-glass-thick']],
    ] as [Variant, string[]][])('renders %s with %j', (variant, expected) => {
      const { button, update } = render();
      update((h) => h.variant.set(variant));
      expect(classes(button())).toEqual(['app-own', 'pn-btn', ...expected].sort());
    });

    it('adds pn-btn-sm and pn-btn-lg; md has no size class', () => {
      const { button, update } = render();
      update((h) => h.size.set('sm'));
      expect(button().classList).toContain('pn-btn-sm');
      update((h) => h.size.set('lg'));
      expect(button().classList).toContain('pn-btn-lg');
      expect(button().classList).not.toContain('pn-btn-sm');
      update((h) => h.size.set('md'));
      expect(Array.from(button().classList).filter((c) => /^pn-btn-(sm|md|lg)$/.test(c))).toEqual(
        [],
      );
    });

    it('spans the full width with block, also as a bare attribute', () => {
      const { button, update } = render();
      update((h) => h.block.set(true));
      expect(button().classList).toContain('pn-btn-block');
      const fixture = TestBed.createComponent(StaticHost);
      fixture.detectChanges();
      const block = fixture.nativeElement.querySelectorAll('button')[2] as HTMLButtonElement;
      expect(block.classList).toContain('pn-btn-block');
    });
  });

  describe('content', () => {
    it('puts the label into pn-btn-label, which cuts it or wraps it in a block button', () => {
      const { button } = render();
      expect(button().querySelector('.pn-btn-label')?.textContent?.trim()).toBe('Save');
    });

    it('shows a decorative 20 px icon before the label', () => {
      const { button, update } = render();
      expect(button().querySelector('svg')).toBeNull();
      update((h) => h.icon.set('plus'));
      const svg = button().querySelector('svg') as SVGSVGElement;
      expect(svg.getAttribute('width')).toBe('20');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS.plus);
      expect(
        svg.compareDocumentPosition(button().querySelector('.pn-btn-label') as Element) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });

    it('shows a decorative 20 px trailing icon after the label, outside it', () => {
      const { button, update } = render();
      update((h) => h.trailingIcon.set('chevron-down'));
      const svgs = button().querySelectorAll('svg');
      expect(svgs).toHaveLength(1);
      const svg = svgs[0]!;
      const label = button().querySelector('.pn-btn-label') as Element;
      expect(svg.getAttribute('width')).toBe('20');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS['chevron-down']);
      // Outside the label, so it stays visible when the label is cut with “…”.
      expect(label.contains(svg)).toBe(false);
      expect(label.compareDocumentPosition(svg) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      update((h) => h.trailingIcon.set(undefined));
      expect(button().querySelector('svg')).toBeNull();
    });

    it('keeps the trailing icon while loading; the spinner replaces only the leading icon', () => {
      const { button, update } = render();
      update((h) => {
        h.icon.set('plus');
        h.trailingIcon.set('chevron-down');
        h.loading.set(true);
      });
      const label = button().querySelector('.pn-btn-label') as Element;
      const before = button().querySelector('.pn-spinner');
      expect(before).not.toBeNull();
      expect(button().querySelector(`path[d="${PN_ICON_PATHS.plus}"]`)).toBeNull();
      const after = button().querySelector(`path[d="${PN_ICON_PATHS['chevron-down']}"]`);
      expect(after).not.toBeNull();
      expect(label.compareDocumentPosition(after!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('takes a custom svg through the pnIcon slot', () => {
      const fixture = TestBed.createComponent(StaticHost);
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelectorAll('button')[3] as HTMLButtonElement;
      const custom = button.querySelector('svg.custom');
      expect(custom).not.toBeNull();
      expect(button.querySelector('.pn-btn-label')?.contains(custom)).toBe(false);
      expect(
        (custom as Element).compareDocumentPosition(
          button.querySelector('.pn-btn-label') as Element,
        ) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });
  });

  describe('type', () => {
    it('is type="button" so that it never submits a form by accident', () => {
      const fixture = TestBed.createComponent(StaticHost);
      fixture.detectChanges();
      const [cancel, send] = fixture.nativeElement.querySelectorAll('button');
      expect(cancel.getAttribute('type')).toBe('button');
      cancel.click();
      expect(fixture.componentInstance.submits).toBe(0);
      expect(send.getAttribute('type')).toBe('submit');
      send.click();
      expect(fixture.componentInstance.submits).toBe(1);
    });

    it('keeps type="reset"', () => {
      const fixture = TestBed.createComponent(StaticHost);
      fixture.detectChanges();
      const reset = fixture.nativeElement.querySelectorAll('button')[4] as HTMLButtonElement;
      expect(reset.getAttribute('type')).toBe('reset');
    });
  });

  describe('disabled and loading', () => {
    it('is enabled and clickable by default', () => {
      const { button, host } = render();
      expect(button().disabled).toBe(false);
      button().click();
      expect(host.clicks).toBe(1);
    });

    it('is disabled with disabled', () => {
      const { button, update, host } = render();
      update((h) => h.disabled.set(true));
      expect(button().disabled).toBe(true);
      button().click();
      expect(host.clicks).toBe(0);
    });

    it('is disabled and busy while loading, and shows the spinner instead of the icon', () => {
      const { button, update, host } = render();
      update((h) => {
        h.icon.set('plus');
        h.loading.set(true);
      });
      expect(button().disabled).toBe(true);
      expect(button().getAttribute('aria-busy')).toBe('true');
      expect(button().querySelector('pn-spinner')).not.toBeNull();
      expect(button().querySelector('pn-icon')).toBeNull();
      button().click();
      expect(host.clicks).toBe(0);
    });

    it('takes loading and disabled as attribute strings', () => {
      const { button, update } = render();
      update((h) => h.loading.set(''));
      expect(button().getAttribute('aria-busy')).toBe('true');
      update((h) => {
        h.loading.set(false);
        h.disabled.set('');
      });
      expect(button().disabled).toBe(true);
    });

    it('drops aria-busy and the spinner when loading ends', () => {
      const { button, update } = render();
      update((h) => h.loading.set(true));
      update((h) => h.loading.set(false));
      expect(button().hasAttribute('aria-busy')).toBe(false);
      expect(button().querySelector('pn-spinner')).toBeNull();
      expect(button().disabled).toBe(false);
    });

    it('shows the spinner instead of a custom pnIcon svg while loading', () => {
      const fixture = TestBed.createComponent(StaticHost);
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelectorAll('button')[5] as HTMLButtonElement;
      expect(button.querySelector('svg.custom-loading')).not.toBeNull();
      fixture.componentInstance.loading.set(true);
      fixture.detectChanges();
      expect(button.querySelector('pn-spinner')).not.toBeNull();
      expect(button.querySelector('svg.custom-loading')).toBeNull();
      fixture.componentInstance.loading.set(false);
      fixture.detectChanges();
      expect(button.querySelector('svg.custom-loading')).not.toBeNull();
    });

    it('keeps its label as accessible name while loading: the spinner is hidden, aria-busy tells the state', () => {
      TestBed.inject(PnI18n).setLang('de');
      const { button, update } = render();
      update((h) => h.loading.set(true));
      const spinner = button().querySelector('pn-spinner') as HTMLElement;
      expect(spinner.getAttribute('aria-hidden')).toBe('true');
      expect(button().getAttribute('aria-busy')).toBe('true');
    });
  });
});
