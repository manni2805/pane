import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import type { PnToastAction, PnToastTone } from './toast.component';

export interface PnToastOptions {
  tone?: PnToastTone;
  action?: PnToastAction;
  /** Milliseconds; default 4000, with an action 8000. `Infinity` stays until `dismiss()`. */
  duration?: number;
}

/** A toast as the Toaster shows it. */
export interface PnToastEntry extends PnToastOptions {
  id: number;
  message: string;
}

/**
 * Shows short feedback in the `<pn-toaster />` of the app: `toast.show('Appointment saved', { tone: 'success' })`.
 * Only one toast at a time; a new one replaces the old one.
 */
@Injectable({ providedIn: 'root' })
export class PnToast {
  private readonly shown = signal<PnToastEntry | null>(null);
  /** The toast on screen, for `PnToaster`. */
  readonly current = this.shown.asReadonly();
  private timer?: ReturnType<typeof setTimeout>;
  private lastId = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  /**
   * The toast appears 60 ms later: when the same action closes a sheet, the sheet is closed by then and the toast
   * appears at the bottom straight away. Returns the number of the toast.
   */
  show(message: string, options: PnToastOptions = {}): number {
    const entry: PnToastEntry = { ...options, id: ++this.lastId, message };
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.shown.set(entry);
      const duration = entry.duration ?? (entry.action ? 8000 : 4000);
      if (Number.isFinite(duration)) this.timer = setTimeout(() => this.dismiss(), duration);
    }, 60);
    return entry.id;
  }

  /** Removes the toast on screen, or the one that is about to appear. */
  dismiss(): void {
    clearTimeout(this.timer);
    this.shown.set(null);
  }
}
