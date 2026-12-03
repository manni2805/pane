import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnSparkline } from './sparkline.component';

@Component({
  imports: [PnSparkline],
  template: `<pn-sparkline
    [data]="data()"
    [label]="label()"
    [width]="width()"
    [height]="height()"
    [area]="area()"
    [muted]="muted()"
    [surface]="surface()"
  />`,
})
class Host {
  readonly data = signal<number[]>([0, 5, 10]);
  readonly label = signal('Revenue over the last three months, rising');
  readonly width = signal<number | string | undefined>(undefined);
  readonly height = signal<number | string | undefined>(undefined);
  readonly area = signal(false);
  readonly muted = signal(false);
  readonly surface = signal<'surface' | 'bg'>('surface');
}

@Component({
  imports: [PnSparkline],
  template: `<pn-sparkline [data]="[1, 2]" label="Rising" width="120" height="40" area muted />`,
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class AttributeHost {}

function render(change: (h: Host) => void = () => {}) {
  const fixture = TestBed.createComponent(Host);
  change(fixture.componentInstance);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const svg = el.querySelector('svg') as SVGSVGElement;
  const line = () => svg.querySelector('.pn-spark-line')?.getAttribute('d');
  const dot = () => {
    const c = svg.querySelector('.pn-spark-dot');
    return c && [c.getAttribute('cx'), c.getAttribute('cy'), c.getAttribute('r')];
  };
  return { fixture, el, svg, line, dot };
}

describe('PnSparkline', () => {
  it('is an image named by the label', () => {
    const { svg, fixture } = render();
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toBe('Revenue over the last three months, rising');
    expect(svg.getAttribute('focusable')).toBe('false');
    fixture.componentInstance.label.set('Umsatz der letzten drei Monate, steigend');
    fixture.detectChanges();
    expect(svg.getAttribute('aria-label')).toBe('Umsatz der letzten drei Monate, steigend');
  });

  it('is 96 × 32 px with the pn-spark class by default', () => {
    const { svg } = render();
    expect(svg.getAttribute('class')).toBe('pn-spark');
    expect(svg.getAttribute('width')).toBe('96');
    expect(svg.getAttribute('height')).toBe('32');
  });

  it('spreads the values over the width, highest at the top', () => {
    // 1 px on the left, 6 px on the other sides for the end dot and its ring
    expect(render().line()).toBe('M1 26L45.5 16L90 6');
  });

  it('puts a dot on the last value', () => {
    expect(render().dot()).toEqual(['90', '6', '5']);
  });

  it('has no axes, no text and no tooltip', () => {
    const { svg } = render();
    expect(svg.textContent?.trim()).toBe('');
    expect(svg.querySelector('.pn-chart-tick, .pn-chart-grid, title')).toBeNull();
    expect(svg.children).toHaveLength(2);
  });

  it('draws the area down to the lower edge only with `area`', () => {
    expect(render().svg.querySelector('.pn-spark-area')).toBeNull();
    const { svg } = render((h) => h.area.set(true));
    expect(svg.firstElementChild?.getAttribute('class')).toBe('pn-spark-area');
    expect(svg.firstElementChild?.getAttribute('d')).toBe('M1 26L45.5 16L90 6L90 32L1 32Z');
  });

  it('switches to the muted colour and to the page background', () => {
    const { svg } = render((h) => {
      h.muted.set(true);
      h.surface.set('bg');
    });
    expect([...svg.classList].sort()).toEqual(['pn-chart-bg', 'pn-spark', 'pn-spark-muted']);
  });

  it('takes sizes and flags as plain attributes', () => {
    const fixture = TestBed.createComponent(AttributeHost);
    fixture.detectChanges();
    const svg = (fixture.nativeElement as HTMLElement).querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('120');
    expect(svg.getAttribute('height')).toBe('40');
    expect(svg.classList).toContain('pn-spark-muted');
    expect(svg.querySelector('.pn-spark-area')).not.toBeNull();
  });

  it('draws a flat line in the middle when nothing changes', () => {
    expect(render((h) => h.data.set([7, 7])).line()).toBe('M1 16L90 16');
  });

  it('skips values that are not numbers', () => {
    const { line } = render((h) => h.data.set([0, NaN, 10]));
    expect(line()).toBe('M1 26L90 6');
  });

  it('shows only the dot for one value and nothing without values', () => {
    const one = render((h) => h.data.set([3]));
    expect(one.line()).toBeUndefined();
    expect(one.dot()).toEqual(['90', '16', '5']);
    const none = render((h) => {
      h.data.set([]);
      h.area.set(true);
    });
    expect(none.svg.children).toHaveLength(0);
    expect(none.svg.getAttribute('aria-label')).not.toBe('');
  });

  it('follows new data', () => {
    const { fixture, line } = render();
    fixture.componentInstance.data.set([10, 0]);
    fixture.detectChanges();
    expect(line()).toBe('M1 6L90 26');
  });
});
