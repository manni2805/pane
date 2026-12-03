import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnIcon } from '../icon/icon.component';
import { PnProgressRing } from './progress-ring.component';

@Component({
  imports: [PnProgressRing],
  template: `<pn-progress-ring
    class="mine"
    label="Savings goal"
    [value]="value()"
    [max]="max()"
    [size]="size()"
    [strokeWidth]="strokeWidth()"
    [shape]="shape()"
  >
    @if (content(); as text) {
      {{ text }}
    }
  </pn-progress-ring>`,
})
class Host {
  readonly value = signal<number | string | null>(0.5);
  readonly max = signal<number | string | undefined>(undefined);
  readonly size = signal<number | string | undefined>(undefined);
  readonly strokeWidth = signal<number | string | undefined>(undefined);
  readonly shape = signal<'full' | 'half'>('full');
  readonly content = signal('');
}

@Component({
  imports: [PnProgressRing],
  template: '<pn-progress-ring label="Steps" value="7" max="10">7/10</pn-progress-ring>',
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class BareHost {}

@Component({
  imports: [PnProgressRing, PnIcon],
  template: `<pn-progress-ring label="Step goal" [value]="1"
    ><pn-icon name="check"
  /></pn-progress-ring>`,
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a host component without inputs
class IconHost {}

describe('PnProgressRing', () => {
  let frames: Map<number, FrameRequestCallback>;
  let lastFrame: number;

  beforeEach(() => {
    frames = new Map();
    lastFrame = 0;
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      frames.set(++lastFrame, callback);
      return lastFrame;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => void frames.delete(id));
  });
  afterEach(() => vi.restoreAllMocks());

  function nextFrame(): void {
    const due = [...frames.values()];
    frames.clear();
    due.forEach((callback) => callback(0));
  }

  function render(change?: (h: Host) => void, settled = true) {
    const fixture = TestBed.createComponent(Host);
    change?.(fixture.componentInstance);
    fixture.detectChanges();
    const ring = fixture.nativeElement.querySelector('pn-progress-ring') as HTMLElement;
    const update = (next?: (h: Host) => void) => {
      next?.(fixture.componentInstance);
      fixture.detectChanges();
    };
    if (settled) {
      nextFrame();
      nextFrame();
      update();
    }
    const part = (name: string) => ring.querySelector(`svg > .pn-ring-${name}`);
    /** Filled share of the arc, read from the dash offset. */
    const share = () => {
      const fill = part('fill');
      const length = Number(fill?.getAttribute('stroke-dasharray'));
      return 1 - Number(fill?.getAttribute('stroke-dashoffset')) / length;
    };
    const aria = () =>
      ['valuemin', 'valuenow', 'valuemax'].map((a) => ring.getAttribute(`aria-${a}`));
    return { fixture, ring, update, part, share, aria };
  }

  it('is a progressbar with the label as its name and a hidden drawing', () => {
    const { ring, aria } = render();
    expect(ring.classList).toContain('pn-ring');
    expect(ring.classList).toContain('mine');
    expect(ring.classList).not.toContain('pn-ring-half');
    expect(ring.getAttribute('role')).toBe('progressbar');
    expect(ring.getAttribute('aria-label')).toBe('Savings goal');
    expect(aria()).toEqual(['0', '0.5', '1']);
    expect(ring.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('is 64 px wide with a 6 px stroke by default and starts at the top', () => {
    const { ring, part } = render();
    expect([ring.style.width, ring.style.height]).toEqual(['64px', '64px']);
    expect(ring.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 64 64');
    for (const name of ['track', 'fill']) {
      expect(part(name)?.getAttribute('r')).toBe('29');
      expect(part(name)?.getAttribute('stroke-width')).toBe('6');
    }
    expect(Number(part('fill')?.getAttribute('stroke-dasharray'))).toBeCloseTo(2 * Math.PI * 29);
    expect(part('fill')?.getAttribute('transform')).toBe('rotate(-90 32 32)');
  });

  it('takes size and stroke width, also as strings', () => {
    const { ring, part, update } = render((h) => {
      h.size.set('96');
      h.strokeWidth.set('8');
    });
    expect([ring.style.width, ring.style.height]).toEqual(['96px', '96px']);
    expect(part('fill')?.getAttribute('r')).toBe('44');
    expect(part('track')?.getAttribute('stroke-width')).toBe('8');
    update((h) => h.size.set(undefined));
    expect(ring.style.width).toBe('64px');
  });

  it('starts empty and fills two frames after it appears', () => {
    const { ring, share, update } = render(undefined, false);
    expect(share()).toBeCloseTo(0);
    expect(ring.classList).toContain('pn-ring-zero');
    expect(ring.getAttribute('aria-valuenow')).toBe('0.5');
    nextFrame();
    update();
    expect(share()).toBeCloseTo(0);
    nextFrame();
    update();
    expect(share()).toBeCloseTo(0.5);
    expect(ring.classList).not.toContain('pn-ring-zero');
  });

  it.each([0, 1])('cancels its frame when it is destroyed after %i frames', (passed) => {
    const { fixture } = render(undefined, false);
    if (passed) nextFrame();
    const own = lastFrame;
    expect(frames.has(own)).toBe(true);
    fixture.destroy();
    expect(frames.has(own)).toBe(false);
  });

  it('fills the share of the maximum and stays within the ring', () => {
    const { share, aria, update } = render((h) => {
      h.value.set('7');
      h.max.set('10');
    });
    expect(share()).toBeCloseTo(0.7);
    expect(aria()).toEqual(['0', '7', '10']);
    update((h) => h.value.set(12));
    expect(share()).toBeCloseTo(1);
    expect(aria()).toEqual(['0', '10', '10']);
    update((h) => h.value.set(-3));
    expect(share()).toBeCloseTo(0);
    expect(aria()).toEqual(['0', '0', '10']);
  });

  it('hides the arc at 0 and without a usable value', () => {
    const { ring, share, aria, update } = render((h) => h.value.set(0));
    expect(ring.classList).toContain('pn-ring-zero');
    update((h) => h.value.set(0.4));
    expect(ring.classList).not.toContain('pn-ring-zero');
    update((h) => h.value.set(null));
    expect(ring.classList).toContain('pn-ring-zero');
    expect(share()).toBeCloseTo(0);
    expect(aria()).toEqual(['0', '0', '1']);
  });

  it('swings out only while it grows towards a value well inside the ring', () => {
    const { ring, update } = render();
    const calm = () => ring.classList.contains('pn-ring-full');
    expect(calm()).toBe(false);
    update((h) => h.value.set(0.9));
    expect(calm()).toBe(false);
    update((h) => h.value.set(0.95));
    expect(calm()).toBe(true);
    update((h) => h.value.set(0.4));
    expect(calm()).toBe(true);
    update((h) => h.value.set(0.6));
    expect(calm()).toBe(false);
    update((h) => h.value.set(1));
    expect(calm()).toBe(true);
  });

  it('takes the plain ease when it falls from a nearly full value', () => {
    const { ring, update } = render();
    update((h) => h.value.set(0.95));
    update((h) => h.value.set(0.6));
    expect(ring.classList).toContain('pn-ring-full');
  });

  it('takes the plain ease when a higher maximum makes the arc fall', () => {
    const { ring, share, update } = render((h) => {
      h.value.set(1);
      h.max.set(2);
    });
    expect(ring.classList).not.toContain('pn-ring-full');
    update((h) => h.max.set(100));
    expect(share()).toBeCloseTo(0.01);
    expect(ring.classList).toContain('pn-ring-full');
  });

  it('shows the content in the centre, and no label element without content', () => {
    const { ring, update } = render();
    expect(ring.querySelector('.pn-ring-label')).toBeNull();
    update((h) => h.content.set('50%'));
    expect(ring.querySelector('.pn-ring-label')?.textContent?.trim()).toBe('50%');
    update((h) => h.content.set(''));
    expect(ring.querySelector('.pn-ring-label')).toBeNull();
  });

  it('shows static content from the start', () => {
    const fixture = TestBed.createComponent(BareHost);
    fixture.detectChanges();
    const ring = (fixture.nativeElement as HTMLElement).querySelector('pn-progress-ring');
    expect(ring?.querySelector('.pn-ring-label')?.textContent).toBe('7/10');
    expect(ring?.getAttribute('aria-valuenow')).toBe('7');
  });

  it('shows an icon without any text in the centre', () => {
    const fixture = TestBed.createComponent(IconHost);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.pn-ring-label > pn-icon > svg')).not.toBeNull();
  });

  it('draws a half ring from the left over the top to the right', () => {
    const { ring, part, share, update } = render((h) => {
      h.shape.set('half');
      h.value.set(0.83);
      h.content.set('83%');
    });
    expect(ring.classList).toContain('pn-ring-half');
    // Height = radius + stroke width.
    expect([ring.style.width, ring.style.height]).toEqual(['64px', '35px']);
    expect(ring.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 64 35');
    for (const name of ['track', 'fill']) {
      expect(part(name)?.getAttribute('d')).toBe('M 3 32 A 29 29 0 0 1 61 32');
      expect(part(name)?.getAttribute('stroke-linecap')).toBe('round');
    }
    expect(Number(part('fill')?.getAttribute('stroke-dasharray'))).toBeCloseTo(Math.PI * 29);
    expect(share()).toBeCloseTo(0.83);
    const label = () => ring.querySelector<HTMLElement>('.pn-ring-label');
    expect(label()?.style.height).toBe('29px');
    expect(label()?.textContent?.trim()).toBe('83%');
    update((h) => h.shape.set('full'));
    expect(part('fill')?.tagName.toLowerCase()).toBe('circle');
    expect(label()?.style.height).toBe('');
    expect(label()?.textContent?.trim()).toBe('83%');
  });
});
