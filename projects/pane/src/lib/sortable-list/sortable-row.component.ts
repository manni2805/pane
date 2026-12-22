import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InjectionToken,
  ViewEncapsulation,
  inject,
  input,
  viewChild,
  type Signal,
} from '@angular/core';
import { PnI18n, type IconName } from '@manni2805/pane/core';
import { PnIcon } from '@manni2805/pane/icon';

/** What a row needs from its list. */
export interface PnSortHost {
  readonly disabled: Signal<boolean>;
  /** Whether there is anything to reorder, i.e. at least two rows. */
  readonly sortable: Signal<boolean>;
  /** The row whose menu is open. */
  readonly menuRow: Signal<PnSortableRow | null>;
  press(row: PnSortableRow, event: PointerEvent): void;
  key(row: PnSortableRow, event: KeyboardEvent): void;
  openMenu(row: PnSortableRow, event: MouseEvent): void;
}

/** Internal: how a row finds its list. */
export const PN_SORT_HOST = new InjectionToken<PnSortHost>('PN_SORT_HOST');

/**
 * Row of a `pn-sortable-list`: `<pn-sortable-row title="Goals" icon="star" />`. Looks like a `pn-list-row` and ends
 * with the handle that moves it. The slots are `pnIcon` (custom svg) and `pnValue`; the row itself is not clickable.
 */
@Component({
  selector: 'pn-sortable-row',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // `title` is an input; as an attribute it would also show the native tooltip.
  host: { class: 'pn-row-item pn-sort-item', role: 'listitem', '[attr.title]': 'null' },
  template: `<div class="pn-row">
    <span class="pn-row-icon">
      @if (icon()) {
        <pn-icon [name]="icon()!" [size]="18" />
      }
      <ng-content select="[pnIcon]"
    /></span>
    <span class="pn-row-text">
      <div class="pn-row-title">{{ title() }}</div>
      <div class="pn-row-sub">{{ subtitle() }}</div>
    </span>
    <span class="pn-row-value"><ng-content select="[pnValue]" /></span>
    @if (list.sortable()) {
      <button
        #handle
        type="button"
        class="pn-sort-handle"
        aria-haspopup="menu"
        aria-keyshortcuts="ArrowUp ArrowDown Home End"
        [attr.aria-expanded]="list.menuRow() === this"
        [attr.aria-label]="i18n.texts().moveItem(title())"
        [disabled]="list.disabled()"
        (pointerdown)="list.press(this, $event)"
        (keydown)="list.key(this, $event)"
        (click)="list.openMenu(this, $event)"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M5 9h14M5 15h14" />
        </svg>
      </button>
    }
  </div>`,
})
export class PnSortableRow {
  /** Also names the handle and is read out after a move. */
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  /** A built-in `IconName` or an app icon from `PN_ICONS` (as `PnIcon.name`). */
  readonly icon = input<IconName | (string & {})>();

  /** @internal */
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** @internal */
  readonly handle = viewChild<ElementRef<HTMLButtonElement>>('handle');
  protected readonly list = inject(PN_SORT_HOST);
  protected readonly i18n = inject(PnI18n);
}
