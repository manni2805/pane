import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { PnMaterial } from '@manni2805/pane/core';
import { PnGlass } from './glass.component';

@Component({
  imports: [PnGlass],
  template: `<pn-glass
      class="app-own"
      [material]="material()"
      [radius]="radius()"
      [floating]="floating()"
      >Content</pn-glass
    >
    <nav pnGlass floating radius="pill" aria-label="Tools">Tools</nav>
    <pn-glass class="bare" />
    <pn-glass class="gone" hidden />`,
})
class Host {
  readonly material = signal<PnMaterial>('regular');
  readonly radius = signal<'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'pill' | undefined>(undefined);
  readonly floating = signal<boolean | string>(false);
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

const classes = (el: Element) => Array.from(el.classList).sort();

describe('PnGlass', () => {
  it('is regular glass by default, without radius or float, and keeps the classes of the app', () => {
    const { query } = render();
    expect(classes(query('.bare'))).toEqual(['bare', 'pn-glass']);
    expect(query('.bare').style.borderRadius).toBe('');
    expect(classes(query('.app-own'))).toEqual(['app-own', 'pn-glass']);
    expect(query('.app-own').textContent).toBe('Content');
  });

  it('switches the material', () => {
    const { query, update } = render();
    update((h) => h.material.set('thin'));
    expect(classes(query('.app-own'))).toEqual(['app-own', 'pn-glass', 'pn-glass-thin']);
    update((h) => h.material.set('thick'));
    expect(classes(query('.app-own'))).toEqual(['app-own', 'pn-glass', 'pn-glass-thick']);
  });

  it('takes the radius from a token and drops it again', () => {
    const { query, update } = render();
    update((h) => h.radius.set('lg'));
    expect(query('.app-own').style.borderRadius).toBe('var(--radius-lg)');
    update((h) => h.radius.set(undefined));
    expect(query('.app-own').style.borderRadius).toBe('');
  });

  it('floats with pn-float', () => {
    const { query, update } = render();
    update((h) => h.floating.set(true));
    expect(query('.app-own').classList).toContain('pn-float');
    update((h) => h.floating.set(false));
    expect(query('.app-own').classList).not.toContain('pn-float');
  });

  it('turns a native element into glass and keeps its meaning and attributes', () => {
    const nav = render().query('nav');
    expect(classes(nav)).toEqual(['pn-float', 'pn-glass']);
    expect(nav.style.borderRadius).toBe('var(--radius-pill)');
    expect(nav.getAttribute('aria-label')).toBe('Tools');
    expect(nav.textContent).toBe('Tools');
  });

  it('is a block like the div of the reference, but respects hidden', () => {
    const { query } = render();
    expect(getComputedStyle(query('.bare')).display).toBe('block');
    expect(getComputedStyle(query('.gone')).display).toBe('none');
  });
});
