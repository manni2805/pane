import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnStat } from '../stat/stat.component';
import { PnStatGroup } from './stat-group.component';

@Component({
  imports: [PnStatGroup, PnStat],
  template: `<pn-stat-group class="mine" [min]="min()">
      <pn-stat label="Income"><span pnValue>€2,710.00</span></pn-stat>
      <pn-stat label="Expenses"><span pnValue>€1,284.50</span></pn-stat>
    </pn-stat-group>
    <pn-stat-group min="160" />
    <pn-stat-group />`,
})
class Host {
  readonly min = signal<number | string | null | undefined>(undefined);
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const groups = [...el.querySelectorAll<HTMLElement>('pn-stat-group')];
  const min = (index: number) => groups[index]?.style.getPropertyValue('--pn-stat-min');
  return { fixture, groups, min };
}

describe('PnStatGroup', () => {
  it('has the tiles as direct children in their order, so that the flex rules reach them', () => {
    const { groups } = render();
    expect([...(groups[0]?.classList ?? [])].sort()).toEqual(['mine', 'pn-stat-group']);
    expect([...(groups[0]?.children ?? [])].map((c) => c.tagName)).toEqual(['PN-STAT', 'PN-STAT']);
    expect(groups[0]?.querySelector('.pn-stat-label')?.textContent?.trim()).toBe('Income');
  });

  it('leaves the minimum width of 200 px to the stylesheet by default', () => {
    expect(render().min(2)).toBe('');
  });

  it('takes another minimum width in px, also as attribute string', () => {
    const { fixture, min } = render();
    expect(min(1)).toBe('160px');
    fixture.componentInstance.min.set(240);
    fixture.detectChanges();
    expect(min(0)).toBe('240px');
  });

  it.each([null, undefined, 0, 'wide'])('ignores the minimum width %s', (value) => {
    const { fixture, min } = render();
    fixture.componentInstance.min.set(240);
    fixture.detectChanges();
    fixture.componentInstance.min.set(value);
    fixture.detectChanges();
    expect(min(0)).toBe('');
  });
});
