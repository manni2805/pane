import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnEmptyState } from './empty-state.component';

@Component({
  imports: [PnEmptyState],
  template: `<pn-empty-state class="plain" title="No appointments yet" [icon]="icon()" />
    <pn-empty-state class="slots">
      <svg pnIcon class="custom" viewBox="0 0 24 24"><path d="M1 1h2" /></svg>
      <b pnTitle>Rich title</b>
      Add the first one.
      <button pnAction type="button" (click)="clicks = clicks + 1">Add</button>
    </pn-empty-state>`,
})
class Host {
  readonly icon = signal<string | undefined>(undefined);
  clicks = 0;
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const query = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
  const update = (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  return { query, update, host: fixture.componentInstance };
}

const shown = (el: Element) => getComputedStyle(el).display !== 'none';

describe('PnEmptyState', () => {
  it('shows only the title when nothing else is given', () => {
    const { query } = render();
    const empty = query('.plain');
    expect(empty.classList).toContain('pn-empty');
    expect(
      Array.from(empty.children)
        .filter(shown)
        .map((c) => c.className),
    ).toEqual(['pn-empty-title']);
    expect(query('.plain > .pn-empty-title').textContent).toBe('No appointments yet');
  });

  it('does not leave a native tooltip behind for the title input', () => {
    expect(render().query('.plain').hasAttribute('title')).toBe(false);
  });

  it('shows a 28 px icon that screen readers skip', () => {
    const { query, update } = render();
    update((h) => h.icon.set('calendar'));
    const icon = query('.plain > .pn-empty-icon');
    expect(shown(icon)).toBe(true);
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.querySelector('svg')?.getAttribute('width')).toBe('28');
    expect(icon.querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS.calendar);
  });

  it('puts icon, title, text and action into their parts, in this order', () => {
    const { query } = render();
    const empty = query('.slots');
    expect(Array.from(empty.children).map((c) => c.className)).toEqual([
      'pn-empty-icon',
      'pn-empty-title',
      'pn-empty-text',
      'pn-empty-action',
    ]);
    expect(Array.from(empty.children).every(shown)).toBe(true);
    expect(query('.slots > .pn-empty-icon > svg.custom')).not.toBeNull();
    expect(query('.slots > .pn-empty-title > b').textContent).toBe('Rich title');
    expect(query('.slots > .pn-empty-text').textContent?.trim()).toBe('Add the first one.');
    expect(query('.slots > .pn-empty-action > button').textContent).toBe('Add');
  });

  it('keeps the action working', () => {
    const { query, host } = render();
    query('.slots button').click();
    expect(host.clicks).toBe(1);
  });
});
