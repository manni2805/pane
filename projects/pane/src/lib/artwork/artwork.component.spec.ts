import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnArtwork, type PnArtworkVariant } from './artwork.component';

@Component({
  imports: [PnArtwork],
  template: `<pn-artwork
    class="app-own"
    [variant]="variant()"
    [seed]="seed()"
    [flip]="flip()"
    [ratio]="ratio()"
    [fill]="fill()"
    [label]="label()"
  />`,
})
class Host {
  readonly variant = signal<PnArtworkVariant | undefined>(undefined);
  readonly seed = signal<string | number | undefined>(undefined);
  readonly flip = signal<boolean | undefined>(undefined);
  readonly ratio = signal<string | undefined>(undefined);
  readonly fill = signal(false);
  readonly label = signal<string | undefined>(undefined);
}

@Component({
  imports: [PnArtwork],
  template: `<pn-artwork variant="arch" flip fill [label]="label" />`,
})
class StaticHost {
  readonly label = 'Gate';
}

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el = (fixture.nativeElement as HTMLElement).querySelector('pn-artwork') as HTMLElement;
  const update = (change: (h: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  /** Tone and element of every shape, e.g. “a:rect”. */
  const shapes = () =>
    Array.from(el.querySelectorAll('rect, circle, path')).map(
      (s) => `${s.getAttribute('class')?.replace('pn-artwork-', '')}:${s.tagName}`,
    );
  /** The SVG markup without Angular's comment nodes, removed in the DOM rather than with a regexp. */
  const picture = () => {
    const svg = el.querySelector('svg')?.cloneNode(true) as SVGSVGElement | undefined;
    if (!svg) return undefined;
    const walker = document.createTreeWalker(svg, NodeFilter.SHOW_COMMENT);
    const comments: Node[] = [];
    while (walker.nextNode()) comments.push(walker.currentNode);
    comments.forEach((c) => c.parentNode?.removeChild(c));
    return svg.innerHTML;
  };
  return { el, update, shapes, picture };
}

describe('PnArtwork', () => {
  it('draws the first motif at 4 / 3 and is hidden from screen readers by default', () => {
    const { el, shapes } = render();
    expect(el.className.split(' ').sort()).toEqual(['app-own', 'pn-artwork']);
    expect(el.style.aspectRatio).toBe('4 / 3');
    expect(shapes()).toEqual(['a:rect', 'c:circle', 'd:rect']);
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.getAttribute('role')).toBeNull();
    expect(el.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('draws every motif with its own shapes as real SVG elements', () => {
    const { el, update, shapes, picture } = render();
    const expected: Record<PnArtworkVariant, string[]> = {
      dune: ['a:rect', 'c:circle', 'd:rect'],
      shore: ['d:rect', 'a:rect', 'c:circle'],
      nook: ['a:rect', 'd:rect', 'c:rect'],
      stack: ['a:rect', 'd:rect', 'c:circle'],
      orbit: ['a:circle', 'd:rect', 'c:circle'],
      arch: ['a:path', 'd:rect', 'c:circle'],
    };
    const pictures = new Set<string | undefined>();
    for (const variant of Object.keys(expected) as PnArtworkVariant[]) {
      update((h) => h.variant.set(variant));
      expect(shapes()).toEqual(expected[variant]);
      for (const node of Array.from(el.querySelectorAll('svg, svg *')))
        expect(node.namespaceURI).toBe('http://www.w3.org/2000/svg');
      pictures.add(picture());
    }
    expect(pictures.size).toBe(6);
  });

  it('hangs each shape on its corner with the numbers of the specification', () => {
    const { el, update } = render();
    const expected: Record<PnArtworkVariant, string[]> = {
      dune: [
        'xMinYMax -10 66.7 73.3 50 7.3',
        'xMaxYMin 75 20 11.7',
        'xMaxYMax 46.7 73.3 66.7 46.7 7.3',
      ],
      shore: [
        'xMinYMin -6.7 -23.3 80 43.3 7.3',
        'xMidYMax -1000 73.3 2100 40 0',
        'xMinYMax 26.7 73.3 8',
      ],
      nook: [
        'xMaxYMin 53.3 -13.3 56.7 50 7.3',
        'xMinYMax 10.7 73.3 50 36.7 7.3',
        'xMaxYMax 50 75.3 30 14.7 7.3',
      ],
      stack: [
        'xMidYMid 6.7 18.7 50 50 7.3',
        'xMidYMid 40 41.3 50 50 7.3',
        'xMaxYMin 72.7 23.3 9.3',
      ],
      orbit: ['xMinYMax 46.7 60 36.7', 'xMaxYMin 42 18.7 50 18.7 9.3', 'xMaxYMax 72 72.7 11.3'],
      arch: [
        'xMidYMax M23.3 110V50a26.7 26.7 0 0 1 53.4 0V110Z',
        'xMidYMax -1000 83.3 2100 30 0',
        'xMinYMin 23.3 29.3 10',
      ],
    };
    const names = ['x', 'y', 'width', 'height', 'rx', 'cx', 'cy', 'r', 'd'];
    for (const variant of Object.keys(expected) as PnArtworkVariant[]) {
      update((h) => h.variant.set(variant));
      const boxes = Array.from(el.querySelectorAll('svg svg'));
      expect(boxes.map((b) => b.getAttribute('viewBox'))).toEqual(Array(3).fill('0 0 100 100'));
      expect(
        boxes.map((b) =>
          [
            b.getAttribute('preserveAspectRatio')?.replace(' meet', ''),
            ...names.map((n) => b.firstElementChild?.getAttribute(n)).filter((v) => v != null),
          ].join(' '),
        ),
      ).toEqual(expected[variant]);
    }
  });

  it('gives the same seed the same picture, and 12 pictures in all', () => {
    const { el, update, picture } = render();
    const look = (seed: string | number) => {
      update((h) => h.seed.set(seed));
      return `${el.classList.contains('pn-artwork-flip')} ${picture()}`;
    };
    const first = look('holiday-2026');
    const all = new Set<string>();
    for (let i = 0; i < 200; i++) all.add(look(i));
    expect(all.size).toBe(12);
    expect(look('holiday-2026')).toBe(first);
    expect(look(7)).toBe(look('7'));
  });

  it('picks the motif of the reference for a seed (FNV-1a)', () => {
    const { el, update, shapes } = render();
    // FNV-1a("a") = 0xe40c292c = 3826002220: rest 4 of 6 is orbit, quotient 637667036 is even
    update((h) => h.seed.set('a'));
    expect(shapes()).toEqual(['a:circle', 'd:rect', 'c:circle']);
    expect(el.classList).not.toContain('pn-artwork-flip');
  });

  it('mirrors a seeded picture unless flip or a fixed variant says otherwise', () => {
    const { el, update } = render();
    const flipped = () => el.classList.contains('pn-artwork-flip');
    let seed = 0;
    while (!flipped() && seed < 50) update((h) => h.seed.set(++seed));
    expect(flipped()).toBe(true);
    update((h) => h.flip.set(false));
    expect(flipped()).toBe(false);
    update((h) => {
      h.flip.set(undefined);
      h.variant.set('dune');
    });
    expect(flipped()).toBe(false);
    update((h) => h.flip.set(true));
    expect(flipped()).toBe(true);
  });

  it('fills a frame instead of keeping its own ratio', () => {
    const { el, update } = render();
    update((h) => h.ratio.set('1 / 1'));
    expect(el.style.aspectRatio).toBe('1 / 1');
    update((h) => h.fill.set(true));
    expect(el.style.aspectRatio).toBe('');
    expect(el.classList).toContain('pn-artwork-fill');
  });

  it('is an image with a name when it stands for something', () => {
    const { el, update } = render();
    update((h) => h.label.set('Cover of the collection Summer'));
    expect(el.getAttribute('role')).toBe('img');
    expect(el.getAttribute('aria-label')).toBe('Cover of the collection Summer');
    expect(el.getAttribute('aria-hidden')).toBeNull();
  });

  it('takes plain attributes', () => {
    const fixture = TestBed.createComponent(StaticHost);
    fixture.detectChanges();
    const el = (fixture.nativeElement as HTMLElement).querySelector('pn-artwork');
    expect(el?.classList).toContain('pn-artwork-flip');
    expect(el?.classList).toContain('pn-artwork-fill');
    expect(el?.querySelector('path')).not.toBeNull();
  });
});
