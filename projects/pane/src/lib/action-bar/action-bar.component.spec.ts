import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnButton } from '../button/button.component';
import type { PnMaterial } from '@manni2805/pane/core';
import { PnActionBar } from './action-bar.component';

@Component({
  imports: [PnActionBar, PnButton],
  template: `<pn-action-bar
      class="app-own"
      [title]="title()"
      [subtitle]="subtitle()"
      [material]="material()"
    >
      <button pnButton size="lg">Book</button>
    </pn-action-bar>
    <pn-action-bar title="Price: ">
      <b pnTitle>49 €</b>
      <i pnSubtitle>Total</i>
    </pn-action-bar>`,
})
class Host {
  readonly title = signal<string | undefined>(undefined);
  readonly subtitle = signal<string | undefined>(undefined);
  readonly material = signal<PnMaterial | undefined>(undefined);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  document.body.appendChild(fixture.nativeElement);
  const bars = (fixture.nativeElement as HTMLElement).querySelectorAll('pn-action-bar');
  const update = (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  return { bar: bars[0]!, slots: bars[1]!, update };
}
const shown = (el: Element | null) => !!el && getComputedStyle(el).display !== 'none';

describe('PnActionBar', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('is a glass bar, regular by default', () => {
    const { bar, update } = setup();
    expect(Array.from(bar.classList).sort()).toEqual(['app-own', 'pn-actionbar', 'pn-glass']);
    update((h) => h.material.set('thick'));
    expect(bar.classList).toContain('pn-glass-thick');
  });

  it('puts the buttons directly into pn-actionbar-actions, where they share the width', () => {
    const { bar } = setup();
    expect(bar.querySelector('.pn-actionbar-actions > .pn-btn')?.textContent?.trim()).toBe('Book');
  });

  it('shows the subtitle above the title', () => {
    const { bar, update } = setup();
    update((h) => {
      h.title.set('49 €');
      h.subtitle.set('Total');
    });
    const info = bar.querySelector('.pn-actionbar-info');
    expect(shown(info)).toBe(true);
    expect(Array.from(info?.children ?? [], (c) => [c.className, c.textContent?.trim()])).toEqual([
      ['pn-actionbar-sub', 'Total'],
      ['pn-actionbar-title', '49 €'],
    ]);
  });

  it('takes no room for the info part without title and subtitle', () => {
    const { bar, update } = setup();
    const info = () => bar.querySelector('.pn-actionbar-info');
    expect(shown(info())).toBe(false);
    update((h) => h.title.set('49 €'));
    expect(shown(info())).toBe(true);
    update((h) => {
      h.title.set(undefined);
      h.subtitle.set('Total');
    });
    expect(shown(info())).toBe(true);
  });

  it('projects pnTitle and pnSubtitle and leaves no native tooltip from a static title', () => {
    const { slots } = setup();
    expect(slots.querySelector('.pn-actionbar-title > b')?.textContent).toBe('49 €');
    expect(slots.querySelector('.pn-actionbar-sub > i')?.textContent).toBe('Total');
    expect(shown(slots.querySelector('.pn-actionbar-info'))).toBe(true);
    expect(slots.hasAttribute('title')).toBe(false);
  });
});
