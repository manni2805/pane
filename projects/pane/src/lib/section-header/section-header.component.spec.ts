import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnButton } from '../button/button.component';
import { PnI18n } from '../i18n/pn-i18n';
import { PnSectionHeader } from './section-header.component';

@Component({
  imports: [PnSectionHeader, PnButton],
  template: `<pn-section-header
      class="plain"
      [title]="title()"
      [level]="level()"
      [showAll]="showAll()"
      (showAllClick)="events.push('showAll')"
    />
    <pn-section-header class="own" title="Savings rates" level="3">
      <button pnButton pnAction variant="tinted" size="sm" (click)="events.push('add')">
        Add savings rate
      </button>
    </pn-section-header>`,
})
class Host {
  readonly title = signal('Goals coming due');
  readonly level = signal<number | string>(2);
  readonly showAll = signal<string | undefined>(undefined);
  readonly events: string[] = [];
}

function render(init: (h: Host) => void = () => undefined) {
  const fixture = TestBed.createComponent(Host);
  init(fixture.componentInstance);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const header = (cls: string) => el.querySelector(`pn-section-header.${cls}`) as HTMLElement;
  const update = (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  return { fixture, header, update, host: fixture.componentInstance };
}

const headings = (el: Element) => Array.from(el.querySelectorAll('h1, h2, h3, h4, h5, h6'));

describe('PnSectionHeader', () => {
  // PnI18n.setLang() writes <html lang>; leave the document as it was for the next spec.
  const initialLang = document.documentElement.lang;
  afterEach(() => (document.documentElement.lang = initialLang));

  describe('title', () => {
    it('is a level-2 heading in title-2 by default, inside the pn-section-head host', () => {
      const { header } = render();
      const host = header('plain');
      expect(host.classList).toContain('pn-section-head');
      expect(getComputedStyle(host).display).toBe('flex');
      const [heading, ...rest] = headings(host);
      expect(rest).toHaveLength(0);
      expect(heading!.tagName).toBe('H2');
      expect(heading!.textContent?.trim()).toBe('Goals coming due');
      expect(Array.from(heading!.classList).sort()).toEqual(['pn-section-title', 't-title-2']);
    });

    it.each([3, 4, 5, 6])('can be a level-%i heading in title-3', (level) => {
      const { header } = render((h) => h.level.set(level));
      const [heading, ...rest] = headings(header('plain'));
      expect(rest).toHaveLength(0);
      expect(heading!.tagName).toBe(`H${level}`);
      expect(heading!.classList).toContain('t-title-3');
      expect(heading!.textContent?.trim()).toBe('Goals coming due');
    });

    it('takes the level as a plain attribute', () => {
      const { header } = render();
      expect(headings(header('own'))[0]!.tagName).toBe('H3');
    });

    it.each([1, 7, 'x'])('keeps a level outside 2–6 (%j) within the range', (level) => {
      const { header } = render((h) => h.level.set(level));
      expect(headings(header('plain'))[0]!.tagName).toBe(level === 7 ? 'H6' : 'H2');
    });

    it('follows a changed title and level', () => {
      const { header, update } = render();
      update((h) => {
        h.title.set('Accounts');
        h.level.set(4);
      });
      const [heading, ...rest] = headings(header('plain'));
      expect(rest).toHaveLength(0);
      expect(heading!.tagName).toBe('H4');
      expect(heading!.textContent?.trim()).toBe('Accounts');
    });

    it('does not leave a native tooltip behind for the title input', () => {
      expect(render().header('plain').hasAttribute('title')).toBe(false);
    });
  });

  describe('“Show all”', () => {
    it('has no action unless one is asked for', () => {
      const { header, update } = render();
      expect(header('plain').querySelector('button')).toBeNull();
      update((h) => h.showAll.set(''));
      expect(header('plain').querySelector('button')).toBeNull();
    });

    it.each([
      ['en', 'savings goals', 'Show all', 'Show all savings goals'],
      ['de', 'Sparziele', 'Alle anzeigen', 'Alle anzeigen: Sparziele'],
    ] as const)(
      '%s: a plain small button after the title with a unique screen-reader label',
      (lang, what, text, label) => {
        TestBed.inject(PnI18n).setLang(lang);
        const { header } = render((h) => h.showAll.set(what));
        const buttons = header('plain').querySelectorAll('button');
        expect(buttons).toHaveLength(1);
        const button = buttons[0]!;
        expect(button.textContent?.trim()).toBe(text);
        expect(button.getAttribute('aria-label')).toBe(label);
        // WCAG 2.5.3: the accessible name starts with the visible text.
        expect(label.startsWith(text)).toBe(true);
        expect(button.type).toBe('button');
        expect(Array.from(button.classList)).toEqual(
          expect.arrayContaining(['pn-btn', 'pn-btn-plain', 'pn-btn-sm']),
        );
        expect(headings(header('plain'))[0]!.compareDocumentPosition(button)).toBe(
          Node.DOCUMENT_POSITION_FOLLOWING,
        );
      },
    );

    it('emits showAllClick', () => {
      const { header, host } = render((h) => h.showAll.set('transactions'));
      header('plain').querySelector('button')!.click();
      expect(host.events).toEqual(['showAll']);
    });

    it('follows a language switch', () => {
      const { fixture, header } = render((h) => h.showAll.set('transactions'));
      TestBed.inject(PnI18n).setLang('de');
      fixture.detectChanges();
      const button = header('plain').querySelector('button')!;
      expect(button.textContent?.trim()).toBe('Alle anzeigen');
      expect(button.getAttribute('aria-label')).toBe('Alle anzeigen: transactions');
    });
  });

  describe('own action', () => {
    it('takes the pnAction slot after the title', () => {
      const { header, host } = render();
      const own = header('own');
      const buttons = own.querySelectorAll('button');
      expect(buttons).toHaveLength(1);
      expect(buttons[0]!.textContent?.trim()).toBe('Add savings rate');
      expect(buttons[0]!.classList).toContain('pn-btn-tinted');
      expect(headings(own)[0]!.compareDocumentPosition(buttons[0]!)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
      buttons[0]!.click();
      expect(host.events).toEqual(['add']);
    });
  });
});
