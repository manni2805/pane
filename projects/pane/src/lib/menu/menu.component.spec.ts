import { Component, PLATFORM_ID, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnMenu, PnMenuTrigger, type PnMenuItem, type PnMenuAnchor } from './menu.component';

@Component({
  imports: [PnMenu],
  template: `<button id="anchor" #a>More</button>
    <pn-menu
      label="Booking"
      [items]="items"
      [open]="open()"
      [anchor]="anchor() ?? a"
      [align]="align()"
      (closed)="onClosed()"
    />`,
})
class Host {
  readonly open = signal<boolean | undefined>(undefined);
  readonly anchor = signal<PnMenuAnchor | undefined>(undefined);
  readonly align = signal<'start' | 'end'>('end');
  closedCount = 0;
  selected: string[] = [];
  readonly items: PnMenuItem[] = [
    { label: 'Locked', disabled: true },
    { label: 'Edit', icon: 'edit', shortcut: 'E', onSelect: () => this.selected.push('edit') },
    { label: 'Duplicate', onSelect: () => this.selected.push('duplicate') },
    { label: 'Delete', destructive: true, onSelect: () => this.selected.push('delete') },
  ];
  onClosed(): void {
    this.closedCount++;
    this.selected.push('closed');
    if (this.open()) this.open.set(false);
  }
}

@Component({
  imports: [PnMenu, PnMenuTrigger],
  template: `<button id="one" [pnMenuTrigger]="menu">One</button>
    <button id="two" [pnMenuTrigger]="menu">Two</button>
    <pn-menu #menu label="Actions" [items]="items" (closed)="closedCount = closedCount + 1" />`,
})
class TriggerHost {
  closedCount = 0;
  selected: string[] = [];
  readonly items: PnMenuItem[] = [
    { label: 'Edit', onSelect: () => this.selected.push('edit') },
    { label: 'Delete', onSelect: () => this.selected.push('delete') },
  ];
}

@Component({
  imports: [PnMenu, PnMenuTrigger],
  template: `@for (row of rows(); track row) {
      <button [id]="row" [pnMenuTrigger]="menu">{{ row }}</button>
    }
    <pn-menu
      #menu
      label="Booking"
      align="start"
      [items]="items"
      [open]="open()"
      [anchor]="{ x: 50, y: 90 }"
      (closed)="open.set(open() && false)"
    />`,
})
class SharedHost {
  readonly rows = signal(['row']);
  readonly open = signal<boolean | undefined>(undefined);
  readonly items: PnMenuItem[] = [{ label: 'Delete', onSelect: () => this.rows.set([]) }];
}

const menu = () => document.querySelector<HTMLElement>('.pn-menu')!;
const entries = () => Array.from(document.querySelectorAll<HTMLButtonElement>('.pn-menu-item'));
const layer = () => document.querySelector<HTMLElement>('.pn-layer-menu');
const press = (key: string) => {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  document.activeElement!.dispatchEvent(e);
  return e;
};
const enter = (fixture: ComponentFixture<unknown>) => {
  fixture.detectChanges();
  vi.advanceTimersByTime(40);
  fixture.detectChanges();
};
const leave = (fixture: ComponentFixture<unknown>) => {
  fixture.detectChanges();
  vi.advanceTimersByTime(380);
  fixture.detectChanges();
};
const rect = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, right: left + width, bottom: top + height }) as DOMRect;

describe('PnMenu', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  beforeEach(() => {
    vi.useFakeTimers();
    // A menu of 200 × 180 px in a window of 400 × 800 px; jsdom has no layout.
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(180);
    vi.stubGlobal('innerWidth', 400);
    vi.stubGlobal('innerHeight', 800);
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  const anchorEl = () => document.getElementById('anchor')!;
  const present = (box = rect(340, 20, 44, 44)) => {
    anchorEl().getBoundingClientRect = () => box;
    host.open.set(true);
    enter(fixture);
    return document.querySelector<HTMLElement>('.pn-menu-pos')!;
  };

  it('renders in place without `open`: thick floating glass with the marker and the entries', () => {
    expect(layer()).toBeNull();
    expect(Array.from(menu().classList).sort()).toEqual([
      'pn-float',
      'pn-glass',
      'pn-glass-thick',
      'pn-menu',
    ]);
    expect(menu().getAttribute('role')).toBe('menu');
    expect(menu().getAttribute('aria-label')).toBe('Booking');
    expect(menu().firstElementChild?.className).toBe('pn-menu-hl');
    expect(entries().map((b) => b.getAttribute('role'))).toEqual(Array(4).fill('menuitem'));
    expect(entries().map((b) => b.style.getPropertyValue('--pn-i'))).toEqual(['0', '1', '2', '3']);
    const edit = entries()[1]!;
    expect(edit.querySelector('.pn-menu-label')?.textContent).toBe('Edit');
    expect(edit.querySelector('.pn-menu-shortcut')?.textContent).toBe('E');
    expect(edit.querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS.edit);
    expect(edit.lastElementChild?.querySelector('svg')?.getAttribute('width')).toBe('20');
    expect(entries()[2]?.querySelector('.pn-menu-shortcut, svg')).toBeNull();
    expect(entries()[3]?.classList).toContain('pn-menu-item-danger');
    expect(entries()[2]?.classList).not.toContain('pn-menu-item-danger');
  });

  it('has one tab stop: the first entry that works', () => {
    expect(entries().map((b) => b.tabIndex)).toEqual([-1, 0, -1, -1]);
    expect(entries()[0]?.disabled).toBe(true);
  });

  it('moves with the arrow keys, Home and End, wraps and skips disabled entries', () => {
    entries()[1]!.focus();
    const walk = (key: string) => {
      expect(press(key).defaultPrevented).toBe(true);
      return entries().indexOf(document.activeElement as HTMLButtonElement);
    };
    expect(['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp', 'Home', 'End'].map(walk)).toEqual([
      2, 3, 1, 3, 1, 3,
    ]);
    expect(press('a').defaultPrevented).toBe(false);
    press('Escape');
    expect(host.closedCount).toBe(1);
  });

  it('picks on click: first onSelect, then closed; nothing for disabled entries', () => {
    entries()[2]!.click();
    entries()[0]!.click();
    expect(host.selected).toEqual(['duplicate', 'closed']);
    expect(host.closedCount).toBe(1);
  });

  it('presents itself over the trigger, focuses the first entry and gives the focus back', () => {
    const pos = present();
    expect(layer()?.parentElement).toBe(document.body);
    expect(layer()?.classList).toContain('pn-layer-in');
    expect(document.body.style.overflow).toBe(''); // a menu leaves the page free
    expect([pos.style.left, pos.style.top]).toEqual(['184px', '20px']);
    expect(pos.style.getPropertyValue('--pn-menu-origin')).toBe('top right');
    expect(pos.style.getPropertyValue('--pn-menu-from')).toBe(
      'inset(0px 0px 136px 156px round 22px)',
    );
    expect(pos.style.getPropertyValue('--pn-mb')).toBe('136px');
    expect(anchorEl().classList).toContain('pn-menu-anchor-open');
    expect(document.activeElement).toBe(entries()[1]);
    press('Escape');
    fixture.detectChanges();
    expect(host.closedCount).toBe(1);
    expect(anchorEl().classList).not.toContain('pn-menu-anchor-open');
    leave(fixture);
    expect(layer()).toBeNull();
    expect(document.activeElement).toBe(anchorEl());
  });

  it('marks the first frame as pre, so that the start shape has no transition', () => {
    host.open.set(true);
    fixture.detectChanges();
    expect(layer()?.classList).toContain('pn-layer-pre');
    enter(fixture);
    expect(layer()?.classList).not.toContain('pn-layer-pre');
  });

  it('opens upwards when there is no room below and stays in the window', () => {
    const pos = present(rect(10, 740, 44, 44));
    // Bottom edge 784 minus the height of 180; the end-aligned left edge would be −146.
    expect([pos.style.left, pos.style.top]).toEqual(['8px', '604px']);
    expect(pos.style.getPropertyValue('--pn-menu-origin')).toBe('bottom right');
  });

  it('keeps clear of the reserved scrollbar, which innerWidth includes', () => {
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(385);
    host.align.set('start');
    expect(present(rect(340, 20, 44, 44)).style.left).toBe('177px');
  });

  it('aligns at the start', () => {
    host.align.set('start');
    const pos = present(rect(30, 20, 44, 44));
    expect(pos.style.left).toBe('30px');
    expect(pos.style.getPropertyValue('--pn-menu-origin')).toBe('top left');
  });

  it('opens at a point as a context menu and returns the focus to where it was', () => {
    host.anchor.set({ x: 50, y: 90 });
    host.align.set('start');
    anchorEl().focus();
    const pos = present();
    expect([pos.style.left, pos.style.top]).toEqual(['50px', '90px']);
    press('Escape');
    leave(fixture);
    expect(document.activeElement).toBe(anchorEl());
  });

  it('covers the whole IconGroup of its trigger', () => {
    const group = document.createElement('div');
    group.className = 'pn-icgroup';
    group.getBoundingClientRect = () => rect(290, 16, 98, 52);
    const button = document.createElement('button');
    button.getBoundingClientRect = () => rect(292, 20, 44, 44);
    group.append(button);
    document.body.append(group);
    host.anchor.set(button);
    const pos = present();
    expect([pos.style.left, pos.style.top]).toEqual(['188px', '16px']);
    group.remove();
  });

  it('closes on a tap outside and on Tab', () => {
    present();
    layer()!.querySelector<HTMLElement>('.pn-layer-scrim')!.click();
    leave(fixture);
    expect(host.closedCount).toBe(1);
    expect(layer()).toBeNull();
    present();
    expect(press('Tab').defaultPrevented).toBe(true);
    expect(host.closedCount).toBe(2);
  });
});

describe('PnMenuTrigger', () => {
  let fixture: ComponentFixture<TriggerHost>;
  const el = (id: string) => document.getElementById(id)!;
  const pointer = (type: string, x: number, y: number, target: Element = document.body) =>
    target.dispatchEvent(
      Object.defineProperty(
        new MouseEvent(type, { clientX: x, clientY: y, bubbles: true }),
        'isPrimary',
        { value: true },
      ),
    );
  beforeEach(() => {
    vi.useFakeTimers();
    fixture = TestBed.createComponent(TriggerHost);
    fixture.detectChanges();
  });
  afterEach(() => {
    Reflect.deleteProperty(document, 'elementFromPoint');
    vi.useRealTimers();
  });

  it('opens and closes the menu and tells its state', () => {
    expect(document.querySelector('.pn-menu')).toBeNull();
    expect(el('one').getAttribute('aria-haspopup')).toBe('menu');
    expect(el('one').getAttribute('aria-expanded')).toBe('false');
    el('one').click();
    enter(fixture);
    expect(layer()?.classList).toContain('pn-layer-in');
    expect(el('one').getAttribute('aria-expanded')).toBe('true');
    expect(el('two').getAttribute('aria-expanded')).toBe('false');
    expect(el('one').classList).toContain('pn-menu-anchor-open');
    entries()[0]!.click();
    leave(fixture);
    expect(fixture.componentInstance.selected).toEqual(['edit']);
    expect(fixture.componentInstance.closedCount).toBe(1);
    expect(layer()).toBeNull();
    expect(document.activeElement).toBe(el('one'));
    el('two').click();
    enter(fixture);
    expect(el('two').classList).toContain('pn-menu-anchor-open');
  });

  it('opens while held; dragging onto an entry and releasing picks it', () => {
    pointer('pointerdown', 10, 10, el('one'));
    vi.advanceTimersByTime(319);
    fixture.detectChanges();
    expect(layer()).toBeNull();
    vi.advanceTimersByTime(1);
    enter(fixture);
    expect(layer()).not.toBeNull();
    const target = entries()[1]!;
    document.elementFromPoint = () => target;
    pointer('pointermove', 10, 80);
    expect(document.querySelector('.pn-menu-hl')?.classList).toContain('pn-menu-hl-on');
    pointer('pointerup', 10, 80);
    expect(fixture.componentInstance.selected).toEqual(['delete']);
    expect(document.querySelector('.pn-menu-hl')?.classList).not.toContain('pn-menu-hl-on');
    // The click the browser sends after the release must not open the menu again.
    el('one').click();
    leave(fixture);
    expect(layer()).toBeNull();
    el('one').click();
    enter(fixture);
    expect(layer()).not.toBeNull();
  });

  it('closes when the drag ends outside, and stays open after a hold without moving', () => {
    pointer('pointerdown', 10, 10, el('one'));
    vi.advanceTimersByTime(320);
    enter(fixture);
    pointer('pointerup', 10, 10);
    el('one').click();
    vi.advanceTimersByTime(200);
    fixture.detectChanges();
    expect(layer()?.classList).toContain('pn-layer-in');
    press('Escape');
    leave(fixture);
    pointer('pointerdown', 10, 10, el('one'));
    vi.advanceTimersByTime(320);
    enter(fixture);
    expect(layer()).not.toBeNull();
    document.elementFromPoint = () => document.body;
    pointer('pointermove', 10, 80);
    pointer('pointerup', 10, 80);
    leave(fixture);
    expect(layer()).toBeNull();
    expect(fixture.componentInstance.selected).toEqual([]);
  });

  it('closes when its trigger goes', () => {
    fixture.destroy();
    const shared = TestBed.createComponent(SharedHost);
    shared.detectChanges();
    el('row').click();
    enter(shared);
    shared.componentInstance.rows.set(['other']);
    leave(shared);
    expect(layer()).toBeNull();
  });

  it('does not open while the right button is held, and picks nothing when the drag is cancelled', () => {
    el('one').dispatchEvent(
      Object.defineProperty(
        new MouseEvent('pointerdown', { button: 2, bubbles: true }),
        'isPrimary',
        { value: true },
      ),
    );
    vi.advanceTimersByTime(400);
    enter(fixture);
    expect(layer()).toBeNull();
    pointer('pointerdown', 10, 10, el('one'));
    vi.advanceTimersByTime(320);
    enter(fixture);
    const target = entries()[1]!;
    document.elementFromPoint = () => target;
    pointer('pointermove', 10, 80);
    pointer('pointercancel', 10, 80);
    expect(fixture.componentInstance.selected).toEqual([]);
    vi.advanceTimersByTime(200);
  });

  it('does not appear in place when the entry removes the last trigger', () => {
    fixture.destroy();
    const shared = TestBed.createComponent(SharedHost);
    shared.detectChanges();
    el('row').click();
    enter(shared);
    entries()[0]!.click();
    leave(shared);
    expect(el('row')).toBeNull();
    expect(menu()).toBeNull();
  });

  it('opens from its trigger also when the app uses `open` for a context menu', () => {
    fixture.destroy();
    const shared = TestBed.createComponent(SharedHost);
    shared.componentInstance.open.set(false);
    shared.detectChanges();
    el('row').getBoundingClientRect = () => rect(120, 20, 44, 44);
    el('row').click();
    enter(shared);
    expect(el('row').getAttribute('aria-expanded')).toBe('true');
    const pos = () => document.querySelector<HTMLElement>('.pn-menu-pos')!;
    expect([pos().style.left, pos().style.top]).toEqual(['120px', '20px']);
    press('Escape');
    leave(shared);
    expect(layer()).toBeNull();
    shared.componentInstance.open.set(true);
    enter(shared);
    expect([pos().style.left, pos().style.top]).toEqual(['50px', '90px']);
    expect(el('row').getAttribute('aria-expanded')).toBe('false');
  });

  it('renders on the server, where there are no DOM classes', () => {
    fixture.destroy();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    for (const name of ['requestAnimationFrame', 'Element', 'HTMLElement']) {
      vi.stubGlobal(name, undefined);
    }
    try {
      const server = TestBed.createComponent(SharedHost);
      server.componentInstance.open.set(true);
      server.detectChanges();
      expect(menu()).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('leaves nothing behind when it is destroyed while open', () => {
    el('one').click();
    enter(fixture);
    expect(layer()).not.toBeNull();
    fixture.destroy();
    expect(layer()).toBeNull();
  });

  it('opens by holding also with `open` and `anchor`, but leaves foreign triggers alone', () => {
    fixture.destroy();
    const controlled = TestBed.createComponent(Host);
    controlled.componentInstance.open.set(false);
    controlled.detectChanges();
    const clicked = vi.fn();
    const foreign = document.createElement('button');
    document.body.append(foreign);
    for (const button of [foreign, el('anchor')]) {
      button.setAttribute('aria-haspopup', 'menu');
      button.addEventListener('click', () => clicked(button.id));
      pointer('pointerdown', 10, 10, button);
      vi.advanceTimersByTime(320);
    }
    expect(clicked.mock.calls).toEqual([['anchor']]);
    foreign.remove();
  });

  it('does not open when the finger scrolls before the hold is over', () => {
    pointer('pointerdown', 10, 10, el('one'));
    pointer('pointermove', 10, 40);
    vi.advanceTimersByTime(400);
    enter(fixture);
    expect(layer()).toBeNull();
    expect(el('one').getAttribute('aria-expanded')).toBe('false');
  });
});
