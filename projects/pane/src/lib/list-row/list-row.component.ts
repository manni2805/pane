import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  ViewEncapsulation,
  booleanAttribute,
  input,
  signal,
  type OnInit,
} from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import type { IconName } from '../../icons/pane-icons';
import { PnIcon } from '../icon/icon.component';

/**
 * Pane `ListRow` inside a `pn-list`: `<pn-list-row title="Account" icon="user" chevron (click)="open()" />`.
 * Slots: `pnTitle`, `pnSubtitle`, `pnValue`, `pnIcon` (custom svg) and `pnTrailing`.
 * The host is the list item. With `chevron` or a `(click)` listener the row inside it is a native
 * `<button>`, which brings focus, Enter and Space; its click bubbles to the host. Such a row must not
 * contain another control in `pnTrailing`. `disabled` (spec 3.19.0) fades the row and takes away click and focus;
 * it stays readable and is announced as unavailable. Disable controls in `pnTrailing` yourself.
 */
@Component({
  selector: 'pn-list-row',
  standalone: true,
  imports: [NgTemplateOutlet, PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // `title` is an input; as an attribute it would also show the native tooltip.
  host: {
    class: 'pn-row-item',
    role: 'listitem',
    '[attr.title]': 'null',
    '[class.pn-row-item-disabled]': 'disabled()',
  },
  template: `<ng-template #content>
      <span
        class="pn-row-icon"
        [style.background]="iconColor() ? 'var(--' + iconColor() + ')' : null"
        [style.color]="iconColor() ? 'var(--on-accent)' : null"
      >
        @if (icon()) {
          <pn-icon [name]="icon()!" [size]="18" />
        }
        <ng-content select="[pnIcon]"
      /></span>
      <span class="pn-row-text">
        <div class="pn-row-title">{{ title() }}<ng-content select="[pnTitle]" /></div>
        <div class="pn-row-sub">{{ subtitle() }}<ng-content select="[pnSubtitle]" /></div>
      </span>
      <span class="pn-row-value"><ng-content select="[pnValue]" /></span>
      <ng-content select="[pnTrailing]" />
      @if (chevron()) {
        <svg
          class="pn-row-chev"
          viewBox="0 0 8 14"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M1 1l6 6-6 6" />
        </svg>
      }
    </ng-template>
    @if (chevron() || clickable()) {
      <button
        type="button"
        class="pn-row"
        [class.pn-row-selected]="selected()"
        [attr.aria-current]="selected() ? 'true' : null"
        [disabled]="disabled()"
        [attr.aria-disabled]="disabled() || null"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </button>
    } @else {
      <div
        class="pn-row"
        [class.pn-row-selected]="selected()"
        [attr.aria-current]="selected() ? 'true' : null"
        [attr.aria-disabled]="disabled() || null"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </div>
    }`,
})
export class PnListRow implements OnInit {
  readonly title = input<string>();
  readonly subtitle = input<string>();
  /** A built-in `IconName` or an app icon from `PN_ICONS` (as `PnIcon.name`). */
  readonly icon = input<IconName | (string & {})>();
  /** Fills the icon tile with this colour. */
  readonly iconColor = input<'accent' | 'success' | 'warning' | 'danger'>();
  /** Only when the row navigates. */
  readonly chevron = input(false, { transform: booleanAttribute });
  /** For a selection in a list, together with a tick in `pnTrailing`. */
  readonly selected = input(false, { transform: booleanAttribute });
  /** Unavailable for now, e.g. offline: faded, no click, no focus, `aria-disabled`. */
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly listeners = new EventEmitter<MouseEvent>();
  /**
   * The native click of the host. This output never emits: Angular binds `(click)` to the DOM event as
   * well, and the output only tells whether the app listens, so that the row can become a button.
   */

  readonly click = outputFromObservable(this.listeners);
  protected readonly clickable = signal(false);

  ngOnInit(): void {
    this.clickable.set(this.listeners.observed);
  }
}
