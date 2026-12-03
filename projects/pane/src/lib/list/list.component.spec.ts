import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnList } from './list.component';

@Component({
  imports: [PnList],
  template: `<pn-list class="plain" [header]="header()" [footer]="footer()">
      <div role="listitem" class="row">One</div>
    </pn-list>
    <pn-list class="slots">
      <strong pnHeader>Rich header</strong>
      <div role="listitem" class="row">One</div>
      @if (showFooter()) {
        <a pnFooter href="#help">Rich footer</a>
      }
    </pn-list>`,
})
class Host {
  readonly header = signal<string | undefined>(undefined);
  readonly footer = signal<string | undefined>(undefined);
  readonly showFooter = signal(false);
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const query = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
  const update = (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  return { query, update };
}

const shown = (el: Element) => getComputedStyle(el).display !== 'none';

describe('PnList', () => {
  it('is a pn-list block with the rows inside a list', () => {
    const { query } = render();
    expect(query('.plain').classList).toContain('pn-list');
    expect(getComputedStyle(query('.plain')).display).toBe('block');
    const body = query('.plain > .pn-list-body');
    expect(body.getAttribute('role')).toBe('list');
    expect(body.querySelector(':scope > .row')?.textContent).toBe('One');
  });

  it('takes no room for a missing header and footer', () => {
    const { query } = render();
    expect(shown(query('.plain > .pn-list-head'))).toBe(false);
    expect(shown(query('.plain > .pn-list-foot'))).toBe(false);
  });

  it('shows header and footer texts around the rows and removes them again', () => {
    const { query, update } = render();
    update((h) => {
      h.header.set('Notifications');
      h.footer.set('You can change this at any time.');
    });
    const list = query('.plain');
    expect(Array.from(list.children).map((c) => c.className)).toEqual([
      'pn-list-head',
      'pn-list-body',
      'pn-list-foot',
    ]);
    expect(list.children[0]!.textContent).toBe('Notifications');
    expect(list.children[2]!.textContent).toBe('You can change this at any time.');
    expect(Array.from(list.children).every(shown)).toBe(true);
    update((h) => h.header.set(undefined));
    expect(shown(list.children[0]!)).toBe(false);
  });

  it('takes header and footer from the slots, also when they appear later', () => {
    const { query, update } = render();
    expect(query('.slots > .pn-list-head > strong').textContent).toBe('Rich header');
    expect(shown(query('.slots > .pn-list-head'))).toBe(true);
    expect(shown(query('.slots > .pn-list-foot'))).toBe(false);
    update((h) => h.showFooter.set(true));
    expect(query('.slots > .pn-list-foot > a').textContent).toBe('Rich footer');
    expect(shown(query('.slots > .pn-list-foot'))).toBe(true);
  });

  it('keeps slot content out of the list itself', () => {
    const { query } = render();
    expect(query('.slots > .pn-list-body').children).toHaveLength(1);
  });
});
