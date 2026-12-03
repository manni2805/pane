import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, inject } from '@angular/core';

/** What the press-drag-release gesture needs from a menu. */
export interface PnHoldMenu {
  opensFrom(element: Element): boolean;
}

interface Hold {
  trigger: HTMLElement;
  x: number;
  y: number;
  timer: ReturnType<typeof setTimeout>;
  /** The menu was opened by the hold. */
  active: boolean;
  moved: boolean;
  entry: HTMLElement | null;
}

const ENTRY = '.pn-layer-menu [role="menuitem"]:not(:disabled)';

/**
 * Internal: press and hold the trigger of a menu, drag onto an entry and release to pick it (Pane 3.11.0). A plain
 * tap, or a hold without moving, leaves the menu open. Port of the document listeners in components/bundle.js, but
 * limited to triggers that belong to a `PnMenu`. The trigger needs `aria-haspopup="menu"`.
 */
@Injectable({ providedIn: 'root' })
export class PnMenuHold {
  private readonly doc = inject(DOCUMENT);
  private readonly menus = new Set<PnHoldMenu>();
  private hold: Hold | null = null;

  constructor() {
    const off = new AbortController();
    const options = { capture: true, signal: off.signal };
    this.doc.addEventListener('pointerdown', (e) => this.down(e), options);
    this.doc.addEventListener('pointermove', (e) => this.move(e), options);
    this.doc.addEventListener('pointerup', (e) => this.end(e, true), options);
    this.doc.addEventListener('pointercancel', (e) => this.end(e, false), options);
    // A long press on touch must not bring the context menu of the browser.
    this.doc.addEventListener(
      'contextmenu',
      (e) => {
        if (this.hold?.active) e.preventDefault();
      },
      options,
    );
    inject(DestroyRef).onDestroy(() => {
      off.abort();
      clearTimeout(this.hold?.timer);
    });
  }

  /** Returns the function that removes the menu again. */
  register(menu: PnHoldMenu): () => void {
    this.menus.add(menu);
    return () => this.menus.delete(menu);
  }

  private down(e: PointerEvent): void {
    if (e.button > 0 || !e.isPrimary) return;
    const trigger = (e.target as Element).closest<HTMLElement>('[aria-haspopup="menu"]');
    if (!trigger || trigger.matches(':disabled') || this.doc.querySelector('.pn-layer-menu'))
      return;
    if (!Array.from(this.menus).some((menu) => menu.opensFrom(trigger))) return;
    const hold: Hold = {
      trigger,
      x: e.clientX,
      y: e.clientY,
      active: false,
      moved: false,
      entry: null,
      timer: setTimeout(() => {
        hold.active = true;
        trigger.click();
      }, 320),
    };
    this.hold = hold;
  }

  private move(e: PointerEvent): void {
    const hold = this.hold;
    if (!hold) return;
    const far = Math.abs(e.clientX - hold.x) + Math.abs(e.clientY - hold.y) > 12;
    if (!hold.active) {
      if (!far) return;
      clearTimeout(hold.timer); // the finger scrolls
      this.hold = null;
      return;
    }
    hold.moved ||= far;
    if (hold.moved) this.mark(hold, this.at(e)?.closest<HTMLElement>(ENTRY) ?? null);
  }

  private end(e: PointerEvent, pick: boolean): void {
    const hold = this.hold;
    this.hold = null;
    if (!hold) return;
    clearTimeout(hold.timer);
    if (!hold.active) return;
    this.marker()?.classList.remove('pn-menu-hl-on');
    if (pick && hold.moved) {
      const target = this.at(e);
      const entry = target?.closest<HTMLElement>(ENTRY);
      if (entry) entry.click();
      else if (!target?.closest('.pn-layer-menu .pn-menu')) {
        this.doc.querySelector<HTMLElement>('.pn-layer-menu .pn-layer-scrim')?.click();
      }
    }
    // The click the browser sends after the release must hit neither the trigger nor the scrim.
    const swallow = (click: Event) => {
      click.stopPropagation();
      click.preventDefault();
    };
    this.doc.addEventListener('click', swallow, true);
    setTimeout(() => this.doc.removeEventListener('click', swallow, true), 150);
  }

  /** The glass marker glides to the entry under the finger; the first time it appears there at once. */
  private mark(hold: Hold, entry: HTMLElement | null): void {
    const marker = this.marker();
    if (!marker || hold.entry === entry) return;
    hold.entry = entry;
    if (!entry) {
      marker.classList.remove('pn-menu-hl-on');
      return;
    }
    const first = !marker.classList.contains('pn-menu-hl-on');
    marker.classList.toggle('pn-menu-hl-snap', first);
    marker.style.height = `${entry.offsetHeight}px`;
    marker.style.transform = `translateY(${entry.offsetTop}px)`;
    if (first) {
      void marker.offsetWidth; // apply the place before the transition comes back
      marker.classList.remove('pn-menu-hl-snap');
    }
    marker.classList.add('pn-menu-hl-on');
  }

  private marker(): HTMLElement | null {
    return this.doc.querySelector('.pn-layer-menu .pn-menu-hl');
  }

  private at(e: PointerEvent): Element | null {
    return this.doc.elementFromPoint(e.clientX, e.clientY);
  }
}
