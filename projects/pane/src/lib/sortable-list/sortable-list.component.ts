import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { PnI18n } from '@manni2805/pane/core';
import { PnMenu, type PnMenuItem } from '@manni2805/pane/menu';
import { RowDrag } from './row-drag';
import { PN_SORT_HOST, PnSortableRow, type PnSortHost } from './sortable-row.component';

/** A row was moved: take it out at `from`, then put it in at `to`. */
export interface PnSortMove {
  from: number;
  to: number;
}

/**
 * Pane `SortableList`: a `pn-list` whose rows people put in another order – by dragging the handle, with the arrow
 * keys, Home and End on it, or with the menu it opens on a tap.
 * `<pn-sortable-list (moved)="move($event)">@for (s of sections(); track s.id) {
 * <pn-sortable-row [title]="s.name" />}</pn-sortable-list>`
 * The app owns the order: it renders the new one in answer to `moved`, straight away. Track the rows by identity and
 * not by `$index`, or focus, motion and announcement stay with the wrong row.
 */
@Component({
  selector: 'pn-sortable-list',
  standalone: true,
  imports: [PnMenu],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'pn-list pn-sort' },
  providers: [{ provide: PN_SORT_HOST, useExisting: PnSortableList }],
  template: `<div class="pn-list-head">{{ header() }}<ng-content select="[pnHeader]" /></div>
    <div #body class="pn-list-body" role="list"><ng-content /></div>
    <div class="pn-list-foot">{{ footer() }}<ng-content select="[pnFooter]" /></div>
    <div class="pn-sort-status" aria-live="polite">
      @for (message of messages(); track message) {
        <span>{{ message.text }}</span>
      }
    </div>
    <pn-menu
      [items]="menuItems()"
      [label]="menuLabel()"
      [open]="menuRow() !== null"
      [anchor]="menuRow()?.handle()"
      (closed)="menuRow.set(null)"
    />`,
})
export class PnSortableList implements PnSortHost {
  /** Short, in sentence case. */
  readonly header = input<string>();
  /** An explanatory sentence. */
  readonly footer = input<string>();
  /** The order cannot be changed for now, e.g. offline: the handles fade, the rows stay readable. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Asks the app to move a row; indexes of the rendered order. */
  readonly moved = output<PnSortMove>();

  /** @internal */
  readonly menuRow = signal<PnSortableRow | null>(null);
  private readonly rows = contentChildren(PnSortableRow);
  /** @internal */
  readonly sortable = computed(() => this.rows().length > 1);

  private readonly i18n = inject(PnI18n);
  private readonly doc = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  /** One entry or none: a new object makes a new element, so that the same text is read out again. */
  protected readonly messages = signal<{ text: string }[]>([]);
  /** From the event until the app has rendered its answer. */
  private moving = false;
  private drag: RowDrag | null = null;
  /** Rows at the start of the drag; another order means that the app has changed it. */
  private dragged: readonly PnSortableRow[] = [];
  /** The click after a drag is no tap. */
  private swallowClick = false;

  protected readonly menuLabel = computed(() =>
    this.i18n.texts().moveItem(this.menuRow()?.title() ?? ''),
  );
  protected readonly menuItems = computed<PnMenuItem[]>(() => {
    const texts = this.i18n.texts();
    const row = this.menuRow();
    const last = this.rows().length - 1;
    const at = row ? this.rows().indexOf(row) : -1;
    const entry = (label: string, to: number, disabled: boolean): PnMenuItem => ({
      label,
      disabled,
      onSelect: () => row && this.move(row, to),
    });
    const step = [entry(texts.moveUp, at - 1, at <= 0), entry(texts.moveDown, at + 1, at === last)];
    if (last < 2) return step;
    return [
      ...step,
      entry(texts.moveToTop, 0, at <= 0),
      entry(texts.moveToBottom, last, at === last),
    ];
  });

  constructor() {
    effect(() => {
      const row = this.menuRow();
      if (row && (this.disabled() || !this.sortable() || !this.rows().includes(row))) {
        this.menuRow.set(null);
      }
    });
    effect(() => {
      const rows = this.rows();
      const disabled = this.disabled();
      const same =
        rows.length === this.dragged.length && rows.every((row, i) => row === this.dragged[i]);
      if (this.drag && (disabled || !same)) untracked(() => this.drag?.cancel());
    });
    inject(DestroyRef).onDestroy(() => this.drag?.destroy());
  }

  /** @internal */
  press(row: PnSortableRow, e: PointerEvent): void {
    if (this.drag?.moving) return; // a second finger
    this.drag?.destroy(); // a press whose release was lost
    this.drag = null;
    this.swallowClick = false;
    const rows = this.rows();
    const handle = row.handle()?.nativeElement;
    if (this.disabled() || this.moving || e.button !== 0 || !handle) return;
    this.dragged = rows;
    const list = this.body().nativeElement;
    this.drag = new RowDrag({
      event: e,
      handle,
      body: list,
      rows: rows.map((r) => r.element),
      from: rows.indexOf(row),
      started: () => {
        this.swallowClick = true;
        list.classList.add('pn-sort-active');
        row.element.classList.add('pn-sort-lifted');
      },
      ended: (to) => {
        this.drag = null;
        // The app may have changed the order on the way; then the old positions mean nothing.
        const same = this.rows() === rows;
        if (to !== null && this.move(row, to)) return;
        this.settle(same ? this.positions() : new Map());
      },
    });
  }

  /** @internal */
  openMenu(row: PnSortableRow, e: MouseEvent): void {
    // A click without a pointer (`detail` 0) comes from the keyboard or a screen reader.
    const swallow = this.swallowClick && e.detail > 0;
    this.swallowClick = false;
    if (!swallow && !this.disabled()) this.menuRow.set(row);
  }

  /** @internal */
  key(row: PnSortableRow, e: KeyboardEvent): void {
    if (this.disabled() || this.drag?.moving || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
      return;
    const last = this.rows().length - 1;
    const at = this.rows().indexOf(row);
    const to = { ArrowUp: at - 1, ArrowDown: at + 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault(); // also at the ends: the page must not scroll now and then
    this.move(row, Math.max(0, Math.min(last, to)));
  }

  /** Asks the app for the move and shows its answer; `false` when there is nothing to ask. */
  private move(row: PnSortableRow, to: number): boolean {
    const from = this.rows().indexOf(row);
    if (this.moving || this.disabled() || from < 0 || to === from) return false;
    // Moving an element in the DOM takes the focus away from it.
    const focused = this.doc.activeElement === row.handle()?.nativeElement;
    const before = this.positions();
    this.moving = true;
    this.moved.emit({ from, to });
    afterNextRender(
      () => {
        this.moving = false;
        this.settle(before, () => {
          if (focused) row.handle()?.nativeElement.focus({ preventScroll: true });
          row.element.scrollIntoView?.({ block: 'nearest' }); // jsdom has none
        });
        // Where the app has really put it.
        const at = this.rows().indexOf(row);
        if (at < 0 || at === from) return;
        const text = this.i18n.texts().movedTo(row.title(), at + 1, this.rows().length);
        this.messages.set([{ text }]);
      },
      { injector: this.injector },
    );
    return true;
  }

  /** Where every row is on screen, relative to the list, so that scrolling in between does not count. */
  private positions(): Map<PnSortableRow, number> {
    const top = this.body().nativeElement.getBoundingClientRect().top;
    return new Map(
      this.rows().map((row) => [row, row.element.getBoundingClientRect().top - top] as const),
    );
  }

  /**
   * Lets the rows spring from where they were to their place in the layout; components.css has the motion and leaves
   * it out with reduced motion. `inPlace` runs while they are at their final place.
   */
  private settle(before: Map<PnSortableRow, number>, inPlace?: () => void): void {
    const styles = this.rows().map((row) => row.element.style);
    for (const style of styles) {
      style.transition = 'none';
      style.setProperty('translate', 'none');
    }
    const now = this.positions();
    inPlace?.();
    this.rows().forEach((row, i) => {
      const distance = (before.get(row) ?? now.get(row) ?? 0) - (now.get(row) ?? 0);
      if (distance) styles[i]?.setProperty('translate', `0 ${distance}px`);
    });
    const body = this.body().nativeElement;
    void body.offsetHeight; // apply the start before the transition comes back
    for (const style of styles) {
      style.transition = '';
      style.setProperty('translate', '');
    }
    body.classList.remove('pn-sort-active');
    for (const row of this.rows()) row.element.classList.remove('pn-sort-lifted');
  }
}
