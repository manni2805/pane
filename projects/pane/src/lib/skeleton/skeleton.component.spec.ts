import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnSkeleton } from './skeleton.component';

@Component({
  imports: [PnSkeleton],
  template: `<pn-skeleton
      class="app-own"
      [variant]="variant()"
      [width]="width()"
      [height]="height()"
    />
    <pn-skeleton class="bare" />`,
})
class Host {
  readonly variant = signal<'text' | 'block' | 'circle'>('text');
  readonly width = signal<number | string | undefined>(undefined);
  readonly height = signal<number | string | undefined>(undefined);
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

describe('PnSkeleton', () => {
  it('is a line of text in the size of components.css by default', () => {
    const bare = render().query('.bare');
    expect(Array.from(bare.classList).sort()).toEqual(['bare', 'pn-skel', 'pn-skel-text']);
    expect(bare.style.width).toBe('');
    expect(bare.style.height).toBe('');
  });

  it('is invisible to screen readers', () => {
    expect(render().query('.bare').getAttribute('aria-hidden')).toBe('true');
  });

  it.each(['block', 'circle'] as const)('switches to the shape %s', (variant) => {
    const { query, update } = render();
    update((h) => h.variant.set(variant));
    expect(Array.from(query('.app-own').classList).sort()).toEqual(
      ['app-own', 'pn-skel', `pn-skel-${variant}`].sort(),
    );
  });

  it('reads numbers as pixels, also from an attribute, and keeps CSS lengths', () => {
    const { query, update } = render();
    update((h) => {
      h.width.set(120);
      h.height.set('16');
    });
    expect(query('.app-own').style.width).toBe('120px');
    expect(query('.app-own').style.height).toBe('16px');
    update((h) => {
      h.width.set('60%');
      h.height.set(undefined);
    });
    expect(query('.app-own').style.width).toBe('60%');
    expect(query('.app-own').style.height).toBe('');
  });
});
