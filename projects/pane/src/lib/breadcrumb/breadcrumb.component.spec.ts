import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import { PnBreadcrumb, type PnBreadcrumbItem } from './breadcrumb.component';

@Component({
  imports: [PnBreadcrumb],
  template: `<pn-breadcrumb class="app-own" [items]="items()" [label]="label()" />`,
})
class Host {
  readonly calls: string[] = [];
  readonly label = signal<string | undefined>(undefined);
  readonly items = signal<PnBreadcrumbItem[]>([
    {
      label: 'Home',
      href: '#home',
      onClick: (event) => {
        event.preventDefault();
        this.calls.push('Home');
      },
    },
    { label: 'Clients', onClick: () => void this.calls.push('Clients') },
    { label: 'Archive' },
    { label: 'Invoice 12', href: '#invoice' },
  ]);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  document.body.appendChild(fixture.nativeElement);
  const nav = fixture.nativeElement.querySelector('pn-breadcrumb') as HTMLElement;
  const entries = () => Array.from(nav.querySelectorAll<HTMLElement>('ol.pn-crumb-list > li'));
  return { fixture, nav, entries, host: fixture.componentInstance };
}

describe('PnBreadcrumb', () => {
  // PnI18n.setLang() writes <html lang>; leave the document as it was for the next spec.
  const initialLang = document.documentElement.lang;
  afterEach(() => {
    document.documentElement.lang = initialLang;
    document.body.innerHTML = '';
  });

  it('is a block navigation with the class of components.css', () => {
    const { nav } = setup();
    expect(nav.getAttribute('role')).toBe('navigation');
    expect(Array.from(nav.classList).sort()).toEqual(['app-own', 'pn-crumb']);
    expect(getComputedStyle(nav).display).toBe('block');
  });

  it('is named in the language of the page or by its label', () => {
    const { fixture, nav, host } = setup();
    TestBed.inject(PnI18n).setLang('en');
    fixture.detectChanges();
    expect(nav.getAttribute('aria-label')).toBe('Path');
    TestBed.inject(PnI18n).setLang('de');
    fixture.detectChanges();
    expect(nav.getAttribute('aria-label')).toBe('Pfad');
    host.label.set('Folders');
    fixture.detectChanges();
    expect(nav.getAttribute('aria-label')).toBe('Folders');
  });

  it('renders link, button, plain text and the current page, which is never a link', () => {
    const { entries } = setup();
    const nodes = entries().map((li) => li.firstElementChild as HTMLElement);
    expect(nodes.map((n) => `${n.tagName}.${n.className}`)).toEqual([
      'A.pn-crumb-link',
      'BUTTON.pn-crumb-link',
      'SPAN.pn-crumb-text',
      'SPAN.pn-crumb-current',
    ]);
    expect(nodes[0]?.getAttribute('href')).toBe('#home');
    expect(nodes[1]?.getAttribute('type')).toBe('button');
    expect(nodes.map((n) => n.getAttribute('aria-current'))).toEqual([null, null, null, 'page']);
    expect(nodes.map((n) => n.querySelector('.pn-crumb-label')?.textContent)).toEqual([
      'Home',
      'Clients',
      'Archive',
      'Invoice 12',
    ]);
  });

  it('calls onClick of links and buttons; the event lets a router take over', () => {
    const { entries, host } = setup();
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    entries()[0]?.firstElementChild?.dispatchEvent(event);
    (entries()[1]?.firstElementChild as HTMLElement | undefined)?.click();
    expect(host.calls).toEqual(['Home', 'Clients']);
    expect(event.defaultPrevented).toBe(true);
  });

  it('separates the levels with a decorative chevron directly in the item (pn-crumb-item > svg)', () => {
    const { entries } = setup();
    const chevrons = entries().map((li) => li.querySelector(':scope > svg'));
    expect(chevrons.map((svg) => svg?.querySelector('path')?.getAttribute('d'))).toEqual([
      PN_ICON_PATHS['chevron-right'],
      PN_ICON_PATHS['chevron-right'],
      PN_ICON_PATHS['chevron-right'],
      undefined,
    ]);
    expect(chevrons[0]?.getAttribute('aria-hidden')).toBe('true');
    expect(chevrons[0]?.getAttribute('stroke-width')).toBe('2');
  });

  it('lets the front levels shrink first', () => {
    const { entries, fixture, host } = setup();
    expect(entries().map((li) => li.style.flexShrink)).toEqual(['1000', '100', '10', '1']);
    host.items.set(Array.from({ length: 9 }, (_, i) => ({ label: `Level ${i}` })));
    fixture.detectChanges();
    expect(entries()[0]?.style.flexShrink).toBe('1000000');
  });
});
