import { Component, PLATFORM_ID, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { PnI18n } from '../i18n/pn-i18n';
import { PnSheetComponent } from './sheet.component';

@Component({
  imports: [PnSheetComponent],
  template: `<button id="opener" (click)="open.set(true)">Open</button>
    <pn-sheet title="Edit booking" [open]="open()" [autoFocus]="autoFocus()" (closed)="onClosed()">
      <input id="name" aria-label="Name" />
      @if (withActions()) {
        <button pnActions id="save">Save</button>
      }
    </pn-sheet>`,
})
class Host {
  readonly open = signal<boolean | undefined>(false);
  readonly autoFocus = signal(true);
  readonly withActions = signal(true);
  veto = false;
  closedCount = 0;
  onClosed(): void {
    this.closedCount++;
    if (!this.veto && this.open() !== undefined) this.open.set(false);
  }
}

@Component({
  imports: [PnSheetComponent],
  template: `<pn-sheet [autoFocus]="false"><em pnTitle>Rich title</em></pn-sheet>
    <pn-sheet [title]="second" open [autoFocus]="false" />`,
})
class SlotHost {
  readonly second = 'Second';
}

@Component({
  imports: [PnSheetComponent],
  template: `<button id="opener">Open</button>
    <pn-sheet title="First" [open]="first()" (closed)="first.set(false)">
      <button id="in-first">Next</button>
    </pn-sheet>
    <pn-sheet title="Second" [open]="second()" (closed)="second.set(false)" />`,
})
class TwoSheets {
  readonly first = signal(false);
  readonly second = signal(false);
}

@Component({
  imports: [PnSheetComponent],
  template: `<button id="opener">Open</button>
    @if (mounted()) {
      <pn-sheet title="Below" open (closed)="closed.push('below')" />
    }
    <pn-sheet title="Top" [open]="top()" [autoFocus]="false" (closed)="closed.push('top')" />`,
})
class Stacked {
  readonly mounted = signal(true);
  readonly top = signal(false);
  readonly closed: string[] = [];
}

const layer = () => document.querySelector<HTMLElement>('.pn-layer');
const panel = () => document.querySelector<HTMLElement>('.pn-sheet')!;
const closeButton = () => panel().querySelector<HTMLButtonElement>('.pn-sheet-head .pn-icbtn')!;
const press = (el: Element, key: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  el.dispatchEvent(event);
  return event;
};
const pointer = (el: Element, type: string, clientY: number) =>
  el.dispatchEvent(new MouseEvent(type, { clientY, bubbles: true }));
/** Two animation frames: the enter motion starts. */
const enter = (fixture: ComponentFixture<unknown>) => {
  fixture.detectChanges();
  vi.advanceTimersByTime(40);
  fixture.detectChanges();
};
/** The leave motion (380 ms) ends. */
const leave = (fixture: ComponentFixture<unknown>) => {
  fixture.detectChanges();
  vi.advanceTimersByTime(380);
  fixture.detectChanges();
};

describe('PnSheetComponent', () => {
  const initialLang = document.documentElement.lang;
  let fixture: ComponentFixture<Host>;
  let host: Host;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.inject(PnI18n).setLang('en');
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => {
    vi.useRealTimers();
    document.body.style.overflow = '';
    document.documentElement.lang = initialLang;
  });

  const openByButton = () => {
    const opener = document.getElementById('opener')!;
    opener.focus();
    opener.click();
    enter(fixture);
    return opener;
  };

  it('renders in place without `open`: thick floating glass, title, close button, no layer', () => {
    host.open.set(undefined);
    fixture.detectChanges();
    expect(layer()).toBeNull();
    expect(fixture.nativeElement.contains(panel())).toBe(true);
    expect(Array.from(panel().classList).sort()).toEqual([
      'pn-float',
      'pn-glass',
      'pn-glass-thick',
      'pn-sheet',
    ]);
    expect(panel().getAttribute('role')).toBe('dialog');
    expect(panel().getAttribute('aria-modal')).toBe('true');
    const title = panel().querySelector('h2.pn-sheet-title')!;
    expect(title.textContent?.trim()).toBe('Edit booking');
    expect(panel().getAttribute('aria-labelledby')).toBe(title.id);
    expect(
      panel().querySelector('.pn-sheet-grabzone > .pn-sheet-grab[aria-hidden]'),
    ).not.toBeNull();
    closeButton().click();
    expect(host.closedCount).toBe(1);
  });

  it('does not leave a native tooltip on the host', () => {
    host.open.set(undefined);
    fixture.detectChanges();
    const element = panel().closest('pn-sheet')!;
    expect(element.hasAttribute('title')).toBe(false);
  });

  it('names the close button in the language of the app', () => {
    host.open.set(undefined);
    fixture.detectChanges();
    expect(closeButton().getAttribute('aria-label')).toBe('Close');
    TestBed.inject(PnI18n).setLang('de');
    fixture.detectChanges();
    expect(closeButton().getAttribute('aria-label')).toBe('Schließen');
  });

  it('shows the actions bar only when there are actions', () => {
    host.open.set(undefined);
    fixture.detectChanges();
    const bar = panel().querySelector<HTMLElement>('.pn-sheet-actions')!;
    expect(bar.querySelector('#save')).not.toBeNull();
    expect(bar.style.display).toBe('');
    host.withActions.set(false);
    fixture.detectChanges();
    expect(bar.style.display).toBe('none');
  });

  it('takes the title as a slot, gives every sheet its own id, and `open` as an attribute', () => {
    fixture.destroy();
    const slots = TestBed.createComponent(SlotHost);
    slots.detectChanges();
    const [first, second] = Array.from(document.querySelectorAll('.pn-sheet'));
    const label = (el?: Element) => document.getElementById(el!.getAttribute('aria-labelledby')!);
    expect(label(first)?.querySelector('em')?.textContent).toBe('Rich title');
    expect(label(second)?.textContent?.trim()).toBe('Second');
    expect(second?.closest('.pn-layer')).not.toBeNull();
  });

  it('is absent while closed and presents itself in a layer on the body with scrim', () => {
    expect(document.querySelector('.pn-sheet')).toBeNull();
    host.open.set(true);
    fixture.detectChanges();
    expect(layer()?.parentElement).toBe(document.body);
    expect(layer()?.className.split(' ')).toContain('pn-layer-sheet');
    expect(layer()?.classList).not.toContain('pn-layer-in');
    expect(layer()?.firstElementChild?.classList).toContain('pn-layer-scrim');
    enter(fixture);
    expect(layer()?.classList).toContain('pn-layer-in');
  });

  it('leaves with the motion, inert, and is removed afterwards', () => {
    openByButton();
    host.open.set(false);
    fixture.detectChanges();
    expect(layer()?.classList).not.toContain('pn-layer-in');
    expect(layer()?.hasAttribute('inert')).toBe(true);
    vi.advanceTimersByTime(379);
    fixture.detectChanges();
    expect(layer()).not.toBeNull();
    vi.advanceTimersByTime(1);
    fixture.detectChanges();
    expect(layer()).toBeNull();
  });

  it('comes back when it is opened again while leaving', () => {
    openByButton();
    host.open.set(false);
    fixture.detectChanges();
    vi.advanceTimersByTime(100);
    host.open.set(true);
    enter(fixture);
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
    expect(layer()?.classList).toContain('pn-layer-in');
    expect(layer()?.hasAttribute('inert')).toBe(false);
    expect(panel().contains(document.activeElement)).toBe(true);
  });

  it('leaves nothing on the body when the component is destroyed while open', () => {
    openByButton();
    expect(layer()).not.toBeNull();
    fixture.destroy();
    expect(layer()).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });

  it('locks the page while open and restores its overflow', () => {
    document.body.style.overflow = 'auto';
    openByButton();
    expect(document.body.style.overflow).toBe('hidden');
    host.open.set(false);
    leave(fixture);
    expect(document.body.style.overflow).toBe('auto');
  });

  it('moves focus in and returns it to the trigger on close', () => {
    const opener = openByButton();
    expect(document.activeElement).toBe(closeButton());
    closeButton().click();
    leave(fixture);
    expect(document.activeElement).toBe(opener);
  });

  it('leaves the focus alone with [autoFocus]="false"', () => {
    host.autoFocus.set(false);
    const opener = openByButton();
    expect(panel()).not.toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('keeps Tab inside, skipping disabled controls, and brings lost focus back', () => {
    openByButton();
    const save = document.getElementById('save') as HTMLButtonElement;
    save.focus();
    expect(press(save, 'Tab').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(closeButton());
    expect(press(closeButton(), 'Tab', { shiftKey: true }).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(save);
    closeButton().focus();
    save.disabled = true;
    expect(press(closeButton(), 'Tab').defaultPrevented).toBe(false);
    const name = document.getElementById('name')!;
    name.focus();
    press(name, 'Tab');
    expect(document.activeElement).toBe(closeButton());
    closeButton().blur();
    press(document.body, 'Tab');
    expect(document.activeElement).toBe(closeButton());
  });

  it('counts only what Tab reaches: no roving tabindex, only the checked radio of a group', () => {
    openByButton();
    const save = document.getElementById('save')!;
    save.insertAdjacentHTML(
      'afterend',
      `<input type="radio" name="r" id="checked" checked /><input type="radio" name="r" />
       <button tabindex="-1">Roving</button>`,
    );
    const checked = document.getElementById('checked')!;
    checked.focus();
    expect(press(checked, 'Tab').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(closeButton());
    press(closeButton(), 'Tab', { shiftKey: true });
    expect(document.activeElement).toBe(checked);
  });

  it('does not pull the focus back when the app moved it on close', () => {
    const opener = openByButton();
    const elsewhere = document.createElement('button');
    document.body.append(elsewhere);
    elsewhere.focus();
    host.open.set(false);
    leave(fixture);
    expect(document.activeElement).toBe(elsewhere);
    expect(document.activeElement).not.toBe(opener);
    elsewhere.remove();
  });

  it('closes on Escape inside and after focus slipped out, once, unless a control used the key', () => {
    host.veto = true;
    openByButton();
    const global = vi.fn();
    window.addEventListener('keydown', global);
    press(closeButton(), 'Escape');
    window.removeEventListener('keydown', global);
    expect(host.closedCount).toBe(1);
    expect(global).not.toHaveBeenCalled();
    closeButton().blur();
    press(document.body, 'Escape');
    expect(host.closedCount).toBe(2);
    const name = document.getElementById('name')!;
    name.addEventListener('keydown', (e) => e.preventDefault(), { once: true });
    press(name, 'Escape');
    expect(host.closedCount).toBe(2);
  });

  it('leaves Escape to the input method, and outside an in-place sheet to the page', () => {
    openByButton();
    press(closeButton(), 'Escape', { isComposing: true });
    expect(host.closedCount).toBe(0);
    host.open.set(undefined);
    fixture.detectChanges();
    press(document.body, 'Escape');
    expect(host.closedCount).toBe(0);
  });

  it('does not enter any more when it is closed within the first frames', () => {
    host.open.set(true);
    fixture.detectChanges();
    host.open.set(false);
    fixture.detectChanges();
    vi.advanceTimersByTime(40);
    fixture.detectChanges();
    expect(layer()?.classList).not.toContain('pn-layer-in');
  });

  it('springs back when the browser cancels the pull', () => {
    openByButton();
    const zone = panel().querySelector('.pn-sheet-grabzone')!;
    pointer(zone, 'pointerdown', 100);
    vi.advanceTimersByTime(1000);
    pointer(zone, 'pointermove', 150);
    pointer(zone, 'pointercancel', 150);
    expect(panel().classList).not.toContain('pn-dragging');
    expect(panel().style.getPropertyValue('--pn-drag')).toBe('0px');
    expect(host.closedCount).toBe(0);
  });

  it('closes on a tap outside without pulling the focus out', () => {
    openByButton();
    const scrim = layer()!.querySelector('.pn-layer-scrim')!;
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    scrim.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    (scrim as HTMLElement).click();
    expect(host.closedCount).toBe(1);
  });

  it('follows the finger on the grabber, springs back on a short pull and closes on a long one', () => {
    openByButton();
    const zone = panel().querySelector('.pn-sheet-grabzone')!;
    pointer(zone, 'pointerdown', 100);
    expect(panel().classList).toContain('pn-dragging');
    vi.advanceTimersByTime(1000);
    pointer(zone, 'pointermove', 118);
    expect(panel().style.getPropertyValue('--pn-drag')).toBe('18px');
    expect(panel().style.getPropertyValue('--pn-stretch')).toBe('0.0200');
    pointer(zone, 'pointermove', 60);
    expect(panel().style.getPropertyValue('--pn-drag')).toBe('0px');
    pointer(zone, 'pointermove', 190);
    expect(panel().style.getPropertyValue('--pn-stretch')).toBe('0.0500');
    pointer(zone, 'pointerup', 190);
    expect(host.closedCount).toBe(0);
    expect(panel().classList).not.toContain('pn-dragging');
    expect(panel().style.getPropertyValue('--pn-drag')).toBe('0px');
    pointer(zone, 'pointerdown', 100);
    vi.advanceTimersByTime(1000);
    pointer(zone, 'pointermove', 221);
    pointer(zone, 'pointerup', 221);
    expect(host.closedCount).toBe(1);
  });

  it('can be pulled even if the browser refuses to capture the pointer', () => {
    openByButton();
    const zone = panel().querySelector<HTMLElement>('.pn-sheet-grabzone')!;
    zone.setPointerCapture = () => {
      throw new DOMException('No active pointer with the given id is found.', 'NotFoundError');
    };
    pointer(zone, 'pointerdown', 100);
    expect(panel().classList).toContain('pn-dragging');
    vi.advanceTimersByTime(1000);
    pointer(zone, 'pointermove', 221);
    pointer(zone, 'pointerup', 221);
    expect(host.closedCount).toBe(1);
  });

  it('closes on a quick flick', () => {
    openByButton();
    const zone = panel().querySelector('.pn-sheet-grabzone')!;
    pointer(zone, 'pointerdown', 100);
    vi.advanceTimersByTime(50);
    pointer(zone, 'pointermove', 140);
    pointer(zone, 'pointerup', 140);
    expect(host.closedCount).toBe(1);
  });

  it('springs back when the app keeps it open after a long pull', () => {
    host.veto = true;
    openByButton();
    const zone = panel().querySelector('.pn-sheet-grabzone')!;
    pointer(zone, 'pointerdown', 100);
    pointer(zone, 'pointermove', 300);
    expect(panel().style.getPropertyValue('--pn-drag')).toBe('200px');
    pointer(zone, 'pointerup', 300);
    fixture.detectChanges();
    expect(host.closedCount).toBe(1);
    expect(panel().style.getPropertyValue('--pn-drag')).toBe('0px');
  });

  it('cannot be pulled when it is rendered in place', () => {
    host.open.set(undefined);
    fixture.detectChanges();
    const zone = panel().querySelector('.pn-sheet-grabzone')!;
    pointer(zone, 'pointerdown', 100);
    pointer(zone, 'pointermove', 400);
    pointer(zone, 'pointerup', 400);
    expect(panel().style.getPropertyValue('--pn-drag')).toBe('');
    expect(host.closedCount).toBe(0);
  });

  it('finds the trigger also when the sheet below closes first, without losing the focus meanwhile', () => {
    fixture.destroy();
    const two = TestBed.createComponent(TwoSheets);
    two.detectChanges();
    const opener = document.getElementById('opener')!;
    opener.focus();
    two.componentInstance.first.set(true);
    enter(two);
    document.getElementById('in-first')!.focus();
    two.componentInstance.second.set(true);
    enter(two);
    two.componentInstance.first.set(false);
    leave(two);
    expect(panel().contains(document.activeElement)).toBe(true);
    two.componentInstance.second.set(false);
    leave(two);
    expect(document.activeElement).toBe(opener);
  });

  it('hands over to a second sheet: page stays locked, Escape closes the top one, focus finds the trigger', () => {
    fixture.destroy();
    const two = TestBed.createComponent(TwoSheets);
    two.detectChanges();
    const opener = document.getElementById('opener')!;
    opener.focus();
    two.componentInstance.first.set(true);
    enter(two);
    document.getElementById('in-first')!.focus();
    two.componentInstance.second.set(true);
    enter(two);
    (document.activeElement as HTMLElement).blur();
    press(document.body, 'Escape');
    expect(two.componentInstance.second()).toBe(false);
    expect(two.componentInstance.first()).toBe(true);
    leave(two);
    expect(document.activeElement?.id).toBe('in-first');
    // The first sheet closes in the same step in which the second one opens.
    two.componentInstance.first.set(false);
    two.componentInstance.second.set(true);
    leave(two);
    expect(document.querySelectorAll('.pn-sheet')).toHaveLength(1);
    expect(document.body.style.overflow).toBe('hidden');
    expect(panel().contains(document.activeElement)).toBe(true);
    two.componentInstance.second.set(false);
    leave(two);
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(opener);
  });

  it('closes only the top sheet on Escape while the focus is still in the one below', () => {
    fixture.destroy();
    const stacked = TestBed.createComponent(Stacked);
    enter(stacked);
    stacked.componentInstance.top.set(true);
    enter(stacked);
    const below = document.activeElement!;
    expect(below.closest('.pn-sheet')?.textContent).toContain('Below');
    press(below, 'Escape');
    expect(stacked.componentInstance.closed).toEqual(['top']);
    press(below, 'Tab');
    expect(document.activeElement?.closest('.pn-sheet')?.textContent).toContain('Top');
  });

  it('returns the focus also when the app removes the open sheet from its tree', () => {
    fixture.destroy();
    const stacked = TestBed.createComponent(Stacked);
    stacked.componentInstance.mounted.set(false);
    enter(stacked);
    const opener = document.getElementById('opener')!;
    opener.focus();
    stacked.componentInstance.mounted.set(true);
    enter(stacked);
    expect(panel().contains(document.activeElement)).toBe(true);
    stacked.componentInstance.mounted.set(false);
    stacked.detectChanges();
    expect(document.activeElement).toBe(opener);
  });

  it('renders nothing on the server, where there are no animation frames', () => {
    fixture.destroy();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    vi.stubGlobal('requestAnimationFrame', undefined);
    try {
      const server = TestBed.createComponent(Stacked);
      server.detectChanges();
      expect(layer()).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
