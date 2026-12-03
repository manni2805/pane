import { DOCUMENT } from '@angular/common';
import {
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
} from '@angular/core';
import type { PnPhase } from './presence';

const FOCUSABLE =
  'a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex]';

/** Presented overlays, the top one last. Only the top one reacts to keys after the focus slipped out. */
const stack: PnModal[] = [];

/**
 * Internal: focus of an overlay. It moves in on open, Tab stays inside, Escape asks to close, and on close it returns
 * to where it was. Port of `useModal` in components/bundle.js; the key handling on the document is the one of `Layer`.
 */
@Directive({
  selector: '[pnModal]',
  host: { '(keydown)': 'key($event)' },
})
export class PnModal {
  /** Phase of the presented overlay; `undefined` when it is rendered in place. */
  readonly phase = input.required<PnPhase | undefined>({ alias: 'pnModal' });
  readonly autoFocus = input(true);
  /** Element that gets the focus first, otherwise the first one Tab can reach. */
  readonly first = input<string>();
  /** Element that gets the focus on close instead of the one that had it before. */
  readonly returnTo = input<HTMLElement>();
  readonly dismiss = output();

  private readonly doc = inject(DOCUMENT);
  private readonly panel = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private back: HTMLElement | null = null;

  constructor() {
    const injector = inject(Injector);
    const presented = computed(() => this.phase() !== undefined);
    const active = computed(() => this.phase() !== 'leaving');
    effect((onCleanup) => {
      if (!active()) return;
      if (presented()) stack.push(this);
      const entered = afterNextRender(() => this.enter(), { injector });
      onCleanup(() => {
        entered.destroy();
        const at = stack.indexOf(this);
        if (at >= 0) stack.splice(at, 1);
        this.leave();
      });
    });

    const onDocumentKey = (e: KeyboardEvent) => {
      if (stack.at(-1) === this && !this.panel.contains(e.target as Node)) this.key(e);
    };
    this.doc.addEventListener('keydown', onDocumentKey);
    inject(DestroyRef).onDestroy(() => this.doc.removeEventListener('keydown', onDocumentKey));
  }

  protected key(e: KeyboardEvent): void {
    // Another overlay lies on top: the key goes on to the document, where that one takes it.
    if (this.phase() !== undefined && stack.at(-1) !== this) return;
    // A control inside used the key itself, or it belongs to the input method.
    if (e.defaultPrevented || e.isComposing) return;
    if (e.key === 'Escape') {
      e.stopPropagation();
      this.dismiss.emit();
    } else if (e.key === 'Tab') {
      this.trap(e);
    }
  }

  private trap(e: KeyboardEvent): void {
    const all = this.focusable();
    const [first, last] = [all[0], all.at(-1)];
    const current = this.doc.activeElement;
    const outside = !this.panel.contains(current);
    if (!first || !last) {
      e.preventDefault();
      this.panel.focus({ preventScroll: true });
    } else if (e.shiftKey && (outside || current === first || current === this.panel)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (outside || current === last)) {
      e.preventDefault();
      first.focus();
    }
  }

  private enter(): void {
    if (!this.autoFocus()) return;
    this.back = this.returnTo() ?? (this.doc.activeElement as HTMLElement | null);
    const selector = this.first();
    const target =
      (selector && this.panel.querySelector<HTMLElement>(selector)) || this.focusable()[0];
    (target ?? this.panel).focus({ preventScroll: true });
  }

  private leave(): void {
    const back = this.back;
    this.back = null;
    if (!back) return;
    // An overlay that was opened from this one finds the way back to the trigger of this one.
    for (const other of stack) {
      if (other.back && this.panel.contains(other.back)) other.back = back;
    }
    // The app may have moved the focus on purpose, or another overlay already holds it.
    const current = this.doc.activeElement;
    if (!current || current === this.doc.body || this.panel.contains(current)) {
      back.focus({ preventScroll: true });
    }
  }

  /** What Tab can reach, in order: not hidden, no roving tabindex, of a radio group only the checked option. */
  private focusable(): HTMLElement[] {
    const all = Array.from(this.panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.tabIndex >= 0 && (el.checkVisibility?.() ?? true),
    );
    const checked = new Set(
      all
        .filter((el) => el.matches('input[type=radio]:checked'))
        .map((el) => el.getAttribute('name')),
    );
    return all.filter(
      (el) =>
        !el.matches('input[type=radio]:not(:checked)') || !checked.has(el.getAttribute('name')),
    );
  }
}
