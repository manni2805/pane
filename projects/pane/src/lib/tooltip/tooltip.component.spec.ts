import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnTooltip } from './tooltip.component';

@Component({
  imports: [PnTooltip],
  template: `<pn-tooltip class="own" [label]="label()" [side]="side()">
    <button aria-label="Search"></button>
  </pn-tooltip>`,
})
class Host {
  readonly label = signal('Search');
  readonly side = signal<'top' | 'bottom' | 'start' | 'end'>('top');
}

describe('PnTooltip', () => {
  const render = () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const tip = fixture.nativeElement.querySelector('pn-tooltip') as HTMLElement;
    return { fixture, tip, host: fixture.componentInstance };
  };

  it('wraps the control and puts the bubble behind it as a direct child', () => {
    const { tip } = render();
    expect(tip.firstElementChild?.tagName).toBe('BUTTON');
    expect(tip.lastElementChild?.className).toBe('pn-tip-bubble');
    expect(tip.lastElementChild?.textContent).toBe('Search');
  });

  it('is hidden from screen readers, since the control carries its name itself', () => {
    const { fixture, tip, host } = render();
    const bubble = tip.querySelector('.pn-tip-bubble')!;
    expect(bubble.getAttribute('role')).toBe('tooltip');
    expect(bubble.getAttribute('aria-hidden')).toBe('true');
    host.label.set('Suchen');
    fixture.detectChanges();
    expect(bubble.textContent).toBe('Suchen');
  });

  it('sits on top by default and takes the other sides as a class', () => {
    const { fixture, tip, host } = render();
    expect(Array.from(tip.classList).sort()).toEqual(['own', 'pn-tip']);
    for (const side of ['bottom', 'start', 'end'] as const) {
      host.side.set(side);
      fixture.detectChanges();
      expect(Array.from(tip.classList).sort()).toEqual(['own', 'pn-tip', `pn-tip-${side}`]);
    }
  });
});
