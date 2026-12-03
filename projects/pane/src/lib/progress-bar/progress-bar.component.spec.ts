import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnProgressBar } from './progress-bar.component';

@Component({
  imports: [PnProgressBar],
  template: `<pn-progress-bar class="mine" [label]="label()" [value]="value()" [max]="max()" />
    <pn-progress-bar label="Upload" />
    <pn-progress-bar label="Steps" value="3" max="5" />
    <pn-progress-bar label="Default maximum" [value]="0.64" />`,
})
class Host {
  readonly label = signal('Groceries budget');
  readonly value = signal<number | string | null | undefined>(0.25);
  readonly max = signal<number | undefined>(1);
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const bars = [...el.querySelectorAll<HTMLElement>('pn-progress-bar')];
  const aria = (index: number) =>
    ['valuemin', 'valuenow', 'valuemax'].map((a) => bars[index]?.getAttribute(`aria-${a}`));
  const width = (index: number) =>
    bars[index]?.querySelector<HTMLElement>('.pn-progress-fill')?.style.width;
  const update = (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  return { bars, aria, width, update };
}

describe('PnProgressBar', () => {
  it('is a progressbar with the label as its name', () => {
    const { bars, update } = render();
    expect([...(bars[0]?.classList ?? [])].sort()).toEqual(['mine', 'pn-progress']);
    expect(bars[0]?.getAttribute('role')).toBe('progressbar');
    expect(bars[0]?.getAttribute('aria-label')).toBe('Groceries budget');
    update((h) => h.label.set('Haushaltsbudget'));
    expect(bars[0]?.getAttribute('aria-label')).toBe('Haushaltsbudget');
  });

  it('fills the share of the maximum, which is 1 by default', () => {
    const { aria, width } = render();
    expect(width(3)).toBe('64%');
    expect(aria(3)).toEqual(['0', '0.64', '1']);
  });

  it('takes value and max as attribute strings', () => {
    const { aria, width } = render();
    expect(width(2)).toBe('60%');
    expect(aria(2)).toEqual(['0', '3', '5']);
  });

  it('is indeterminate without a value: no share, no value for screen readers', () => {
    const { bars, aria, width } = render();
    expect(bars[1]?.className).toBe('pn-progress pn-progress-ind');
    expect(aria(1)).toEqual(['0', null, null]);
    expect(width(1)).toBe('');
  });

  it.each([null, undefined, 'unknown'])('becomes indeterminate with the value %s', (value) => {
    const { bars, aria, width, update } = render();
    update((h) => h.value.set(value));
    expect(bars[0]?.classList).toContain('pn-progress-ind');
    expect(aria(0)).toEqual(['0', null, null]);
    expect(width(0)).toBe('');
    update((h) => h.value.set(0.5));
    expect(bars[0]?.classList).not.toContain('pn-progress-ind');
    expect(width(0)).toBe('50%');
  });

  it('shows 0 as an empty bar, not as indeterminate', () => {
    const { bars, aria, width, update } = render();
    update((h) => h.value.set(0));
    expect(bars[0]?.classList).not.toContain('pn-progress-ind');
    expect(width(0)).toBe('0%');
    expect(aria(0)).toEqual(['0', '0', '1']);
  });

  it('stays within the track and the ARIA range when a budget is exceeded or negative', () => {
    const { aria, width, update } = render();
    update((h) => h.value.set(1.2));
    expect(width(0)).toBe('100%');
    expect(aria(0)).toEqual(['0', '1', '1']);
    update((h) => h.value.set(-0.2));
    expect(width(0)).toBe('0%');
    expect(aria(0)).toEqual(['0', '0', '1']);
  });

  it.each([0, undefined])('falls back to the maximum 1 for %s', (max) => {
    const { aria, width, update } = render();
    update((h) => h.max.set(max));
    expect(width(0)).toBe('25%');
    expect(aria(0)).toEqual(['0', '0.25', '1']);
  });
});
