import { Component, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnI18n } from '../i18n/pn-i18n';
import { PnSortableList, type PnSortMove } from './sortable-list.component';
import { PnSortableRow } from './sortable-row.component';

const ROW = 50;

@Component({
  imports: [PnSortableList, PnSortableRow],
  template: `@if (shown()) {
    <div class="scroller">
      <pn-sortable-list [disabled]="disabled()" (moved)="move($event)">
        @for (name of names(); track name) {
          <pn-sortable-row [title]="name" />
        }
      </pn-sortable-list>
    </div>
  }`,
})
class Host {
  readonly names = signal(['A', 'B', 'C', 'D']);
  readonly disabled = signal(false);
  readonly shown = signal(true);
  readonly moves: PnSortMove[] = [];
  readonly i18n = inject(PnI18n);

  move(move: PnSortMove): void {
    this.moves.push(move);
    this.names.update((names) => {
      const next = [...names];
      next.splice(move.to, 0, ...next.splice(move.from, 1));
      return next;
    });
  }
}

/** jsdom has no layout: every row is 50px high, the list starts at the top of the window. */
function fakeLayout() {
  const index = (el: Element) => Array.from(el.parentElement?.children ?? []).indexOf(el);
  const isRow = (el: Element) => el.classList.contains('pn-sort-item');
  const scrolled = (el: Element) => el.closest('.scroller')?.scrollTop ?? 0;
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return isRow(this) ? index(this) * ROW : 0;
  });
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return isRow(this) ? ROW : 0;
  });
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    if (isRow(this)) {
      return new DOMRect(0, index(this) * ROW + shift(this) - scrolled(this), 300, ROW);
    }
    if (this.classList.contains('pn-list-body')) {
      return new DOMRect(0, -scrolled(this), 300, this.childElementCount * ROW);
    }
    return new DOMRect(0, 0, 300, 120); // the scroller
  });
}

/** Vertical distance a row is moved by. */
function shift(row: Element): number {
  const value = (row as HTMLElement).style.getPropertyValue('translate');
  return parseFloat(value.split(' ')[1] ?? '0');
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  const host = fixture.componentInstance;
  host.i18n.setLang('en');
  const el = fixture.nativeElement as HTMLElement;
  document.body.append(el);
  await fixture.whenStable();
  const rows = () => Array.from(el.querySelectorAll<HTMLElement>('.pn-sort-item'));
  const order = () => rows().map((row) => row.querySelector('.pn-row-title')!.textContent);
  const handle = (title: string) =>
    rows()[order().indexOf(title)]!.querySelector<HTMLButtonElement>('.pn-sort-handle')!;
  const pointer = (type: string, target: EventTarget, y: number, init: PointerEventInit = {}) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        pointerId: 1,
        isPrimary: true,
        buttons: type === 'pointerup' ? 0 : 1,
        clientY: y,
        bubbles: true,
        cancelable: true,
        ...init,
      }),
    );
  /** Presses the handle in the middle of its row and drags it by so many pixels. */
  const drag = (title: string, distance: number) => {
    const y = order().indexOf(title) * ROW + ROW / 2;
    pointer('pointerdown', handle(title), y);
    pointer('pointermove', document, y + distance);
    return y + distance;
  };
  const shifts = () => rows().map(shift);
  const lifted = () => el.querySelector('.pn-sort-lifted .pn-row-title')?.textContent ?? null;
  const status = () => el.querySelector('.pn-sort-status')!.textContent!.trim();
  const menu = () => document.querySelector('.pn-layer-menu');
  return {
    ...{ fixture, host, el, rows, order, handle, pointer, drag, shifts, lifted, status, menu },
  };
}

describe('PnSortableList: dragging the handle', () => {
  const initialLang = document.documentElement.lang;
  beforeEach(() => fakeLayout());
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
    document.documentElement.lang = initialLang;
  });

  it('lets the row follow the finger and the others make room', async () => {
    const { drag, shifts, lifted, host } = await setup();
    drag('A', 60);
    expect(lifted()).toBe('A');
    expect(shifts()).toEqual([60, -ROW, 0, 0]);
    expect(host.moves).toEqual([]);
  });

  it('makes room in the other direction, too', async () => {
    const { drag, shifts } = await setup();
    drag('D', -80);
    expect(shifts()).toEqual([0, ROW, ROW, -80]);
  });

  it('reports the new place on release and announces it', async () => {
    const { fixture, drag, pointer, host, order, shifts, lifted, status } = await setup();
    const y = drag('A', 110);
    pointer('pointerup', document, y);
    await fixture.whenStable();
    expect(host.moves).toEqual([{ from: 0, to: 2 }]);
    expect(order()).toEqual(['B', 'C', 'A', 'D']);
    expect(status()).toBe('A, position 3 of 4');
    expect(lifted()).toBeNull();
    expect(shifts()).toEqual([0, 0, 0, 0]);
  });

  it('puts the row back when it is released where it was', async () => {
    const { fixture, drag, pointer, host, shifts, lifted } = await setup();
    pointer('pointerup', document, drag('B', 10));
    await fixture.whenStable();
    expect(host.moves).toEqual([]);
    expect(shifts()).toEqual([0, 0, 0, 0]);
    expect(lifted()).toBeNull();
  });

  it('keeps the row at the list, however far the finger goes', async () => {
    const { drag, pointer, shifts, host } = await setup();
    drag('B', 900);
    expect(shifts()[1]).toBeLessThanOrEqual(2 * ROW + 6);
    pointer('pointermove', document, -900);
    expect(shifts()[1]).toBeGreaterThanOrEqual(-ROW - 6);
    pointer('pointerup', document, -900);
    expect(host.moves).toEqual([{ from: 1, to: 0 }]);
  });

  it('keeps the focus on the handle when it had it', async () => {
    const { fixture, drag, pointer, handle } = await setup();
    handle('A').focus();
    pointer('pointerup', document, drag('A', 110));
    await fixture.whenStable();
    expect(document.activeElement).toBe(handle('A'));
  });

  it('starts only at the handle', async () => {
    const { rows, pointer, lifted } = await setup();
    pointer('pointerdown', rows()[0]!.querySelector('.pn-row-title')!, 25);
    pointer('pointermove', document, 90);
    expect(lifted()).toBeNull();
  });

  it('takes a small movement as a tap, which opens the menu', async () => {
    const { fixture, drag, pointer, handle, lifted, menu } = await setup();
    const y = drag('A', 3);
    expect(lifted()).toBeNull();
    pointer('pointerup', document, y);
    handle('A').click();
    await fixture.whenStable();
    expect(menu()).not.toBeNull();
  });

  it('does not open the menu with the click that ends a drag, but with the next one', async () => {
    const { fixture, drag, pointer, handle, menu } = await setup();
    const click = () =>
      handle('A').dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true }));
    pointer('pointerup', document, drag('A', 60));
    click();
    await fixture.whenStable();
    expect(menu()).toBeNull();
    pointer('pointerdown', handle('A'), 75);
    pointer('pointerup', document, 75);
    click();
    await fixture.whenStable();
    expect(menu()).not.toBeNull();
  });

  it('ignores a second finger, other mouse buttons and a disabled list', async () => {
    const { fixture, host, drag, pointer, handle, shifts, lifted } = await setup();
    drag('A', 60);
    pointer('pointermove', document, 5, { pointerId: 2 });
    pointer('pointerup', document, 5, { pointerId: 2 });
    expect(shifts()[0]).toBe(60);
    pointer('pointercancel', document, 5);
    pointer('pointerdown', handle('A'), 25, { button: 2 });
    pointer('pointermove', document, 90);
    expect(lifted()).toBeNull();
    host.disabled.set(true);
    await fixture.whenStable();
    drag('A', 60);
    expect(lifted()).toBeNull();
  });

  describe('ends without a move', () => {
    const escape = () => {
      const event = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      });
      document.body.dispatchEvent(event);
      return event;
    };

    it('on Escape, which does not reach the sheet around the list', async () => {
      const outer = vi.fn();
      document.addEventListener('keydown', outer);
      const { drag, pointer, host, shifts, lifted, order } = await setup();
      const y = drag('A', 110);
      expect(escape().defaultPrevented).toBe(true);
      expect(outer).not.toHaveBeenCalled();
      expect(lifted()).toBeNull();
      expect(shifts()).toEqual([0, 0, 0, 0]);
      pointer('pointermove', document, y);
      pointer('pointerup', document, y);
      expect(host.moves).toEqual([]);
      expect(order()).toEqual(['A', 'B', 'C', 'D']);
      escape(); // nothing to cancel any more
      expect(outer).toHaveBeenCalledOnce();
      document.removeEventListener('keydown', outer);
    });

    it.each(['pointercancel', 'lostpointercapture'])('on %s', async (type) => {
      const { drag, pointer, host, shifts, lifted } = await setup();
      const y = drag('A', 110);
      pointer(type, document, y);
      pointer('pointerup', document, y);
      expect(lifted()).toBeNull();
      expect(shifts()).toEqual([0, 0, 0, 0]);
      expect(host.moves).toEqual([]);
    });

    it('when the button was released outside the window', async () => {
      const { drag, pointer, lifted, host } = await setup();
      drag('A', 110);
      pointer('pointermove', document, 140, { buttons: 0 });
      expect(lifted()).toBeNull();
      expect(host.moves).toEqual([]);
    });

    it('when the app changes the order meanwhile', async () => {
      const { fixture, drag, pointer, host, shifts, lifted, order } = await setup();
      const y = drag('A', 110);
      host.names.set(['D', 'C', 'B', 'A']);
      await fixture.whenStable();
      expect(lifted()).toBeNull();
      expect(shifts()).toEqual([0, 0, 0, 0]);
      pointer('pointerup', document, y);
      expect(host.moves).toEqual([]);
      expect(order()).toEqual(['D', 'C', 'B', 'A']);
    });

    it('when the row goes away or the list becomes disabled', async () => {
      const { fixture, drag, pointer, host, lifted } = await setup();
      const y = drag('A', 110);
      host.names.set(['B', 'C', 'D']);
      await fixture.whenStable();
      expect(lifted()).toBeNull();
      pointer('pointerup', document, y);
      drag('B', 60);
      expect(lifted()).toBe('B');
      host.disabled.set(true);
      await fixture.whenStable();
      expect(lifted()).toBeNull();
      expect(host.moves).toEqual([]);
    });

    it('when the whole list goes away', async () => {
      const { fixture, drag, pointer, host } = await setup();
      const y = drag('A', 110);
      host.shown.set(false);
      await fixture.whenStable();
      pointer('pointermove', document, y);
      pointer('pointerup', document, y);
      expect(host.moves).toEqual([]);
    });
  });

  it('keeps dragging when the pointer cannot be captured', async () => {
    const capture = vi.fn(() => {
      throw new DOMException('No active pointer', 'NotFoundError');
    });
    const { drag, handle, shifts } = await setup();
    handle('A').setPointerCapture = capture;
    drag('A', 60);
    expect(capture).toHaveBeenCalledWith(1);
    expect(shifts()[0]).toBe(60);
  });

  it('does not slide with reduced motion', async () => {
    const { rows } = await setup();
    expect(getComputedStyle(rows()[1]!).transition).toContain('translate');
    document.documentElement.setAttribute('data-reduce-motion', '');
    expect(getComputedStyle(rows()[1]!).transition).not.toContain('translate');
    document.documentElement.removeAttribute('data-reduce-motion');
  });

  describe('at the edge of a scrolling container', () => {
    /** Runs the animation frames by hand, 16ms apart. */
    function frames() {
      let next: FrameRequestCallback | null = null;
      let time = 0;
      vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
        next = callback;
        return 1;
      });
      vi.stubGlobal('cancelAnimationFrame', () => (next = null));
      return (count: number) => {
        for (let i = 0; i < count; i++) {
          const run = next;
          next = null;
          run?.((time += 16));
        }
      };
    }

    async function scrolling() {
      const all = await setup();
      const scroller = all.el.querySelector<HTMLElement>('.scroller')!;
      scroller.style.overflowY = 'auto';
      vi.spyOn(scroller, 'scrollHeight', 'get').mockReturnValue(4 * ROW);
      vi.spyOn(scroller, 'clientHeight', 'get').mockReturnValue(120);
      return { ...all, scroller };
    }

    it('scrolls on while the finger rests there, and the row stays under it', async () => {
      const { drag, pointer, scroller, shifts, host } = await scrolling();
      const run = frames();
      drag('A', 90); // to 115 of 120
      run(3);
      const some = scroller.scrollTop;
      expect(some).toBeGreaterThan(0);
      expect(shifts()[0]).toBeCloseTo(90 + some);
      run(200);
      expect(scroller.scrollTop).toBeGreaterThanOrEqual(4 * ROW - 120); // no further than the list
      expect(scroller.scrollTop).toBeLessThan(4 * ROW - 120 + 20);
      pointer('pointerup', document, 115);
      expect(host.moves).toEqual([{ from: 0, to: 3 }]);
      const end = scroller.scrollTop;
      run(3);
      expect(scroller.scrollTop).toBe(end);
    });

    it('does not scroll in the middle, nor away from the direction of the finger', async () => {
      const { drag, pointer, scroller } = await scrolling();
      const run = frames();
      drag('A', 35);
      run(5);
      expect(scroller.scrollTop).toBe(0);
      pointer('pointercancel', document, 0);
      const { handle } = { handle: scroller.querySelectorAll<HTMLElement>('.pn-sort-handle')[2]! };
      pointer('pointerdown', handle, 118);
      pointer('pointermove', document, 108);
      run(5);
      expect(scroller.scrollTop).toBe(0);
    });

    it('counts what lies over the lower edge, e.g. the buttons of a sheet', async () => {
      const { drag, scroller } = await scrolling();
      scroller.style.setProperty('scroll-padding-bottom', '40px');
      const run = frames();
      drag('A', 35); // to 60 of 80
      run(3);
      expect(scroller.scrollTop).toBeGreaterThan(0);
    });
  });
});
