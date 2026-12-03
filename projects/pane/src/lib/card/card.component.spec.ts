import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnCard } from './card.component';

@Component({
  imports: [PnCard],
  template: `<pn-card class="app-own" role="region" aria-label="Balance"><p>Content</p></pn-card>
    <pn-card class="gone" hidden />`,
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class Host {}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  return (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
}

describe('PnCard', () => {
  it('is an opaque pn-card, never glass, and keeps the classes of the app', () => {
    const card = render()('.app-own');
    expect(Array.from(card.classList).sort()).toEqual(['app-own', 'pn-card']);
  });

  it('shows its content directly, so that the padding of the card applies to it', () => {
    const card = render()('.app-own');
    expect(card.querySelector(':scope > p')?.textContent).toBe('Content');
  });

  it('keeps native attributes', () => {
    const card = render()('.app-own');
    expect(card.getAttribute('role')).toBe('region');
    expect(card.getAttribute('aria-label')).toBe('Balance');
  });

  it('is a block like the div of the reference, but respects hidden', () => {
    const query = render();
    expect(getComputedStyle(query('.app-own')).display).toBe('block');
    expect(getComputedStyle(query('.gone')).display).toBe('none');
  });
});
