import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  type OutputRefSubscription,
  type TemplateRef,
} from '@angular/core';
import { PnI18n } from '../i18n/pn-i18n';
import { PnIcon } from '../icon/icon.component';
import { asTemplate } from '../util/template-ref';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- `any` as in the specification: a bare PnTableColumn fits every row
export interface PnTableColumn<T = any> {
  /** Field of the row, and the name of the column in `PnTableSort`. */
  key: string;
  label: string;
  /** `end` for numbers and amounts. */
  align?: 'start' | 'end';
  /** A number is in pixels. */
  width?: number | string;
  sortable?: boolean;
  /** Text of the cell, or a template with the row as `$implicit`; by default the field `key`. */
  render?: ((row: T) => string | number | null | undefined) | TemplateRef<{ $implicit: T }>;
}

export interface PnTableSort {
  key: string;
  dir: 'asc' | 'desc';
}

/**
 * Pane `Table`, a data table for desktop:
 *
 * ```html
 * <pn-table label="Bookings" [columns]="columns" [rows]="sorted()" rowKey="id" [(sort)]="sort" (rowClick)="open($event)">
 *   <span pnEmpty>No bookings in March</span>
 * </pn-table>
 * ```
 *
 * Sorting is controlled: the table reports column and direction, the app sorts `rows`. Rows are clickable (and
 * in the tab order) only while something listens to `rowClick`. A table that is too wide scrolls sideways and
 * becomes a focusable region, so that the keyboard can scroll it.
 */
@Component({
  selector: 'pn-table',
  standalone: true,
  imports: [NgTemplateOutlet, PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // The reference is a <div>; a custom element is inline by default.
  styles: 'pn-table:where(:not([hidden])) { display: block; }',
  host: {
    class: 'pn-table-wrap',
    '[attr.tabindex]': 'scrolls() ? 0 : null',
    '[attr.role]': "scrolls() ? 'region' : null",
    '[attr.aria-label]': 'scrolls() ? label() : null',
  },
  template: `<table class="pn-table" [attr.aria-label]="label()">
    <thead>
      <tr>
        @for (col of heads(); track col.key) {
          <th
            scope="col"
            class="pn-table-th"
            [class.pn-table-end]="col.end"
            [class.pn-table-th-sort]="col.sortable"
            [style.width]="col.width"
            [attr.aria-sort]="col.ariaSort"
          >
            @if (col.sortable) {
              <button type="button" class="pn-table-sort" (click)="sortBy(col.key)">
                <span class="pn-table-sort-label">{{ col.label }}</span>
                <!-- always there, so a column keeps its width when it becomes the sorted one -->
                <span class="pn-table-sort-icon" aria-hidden="true">
                  @if (col.icon) {
                    <pn-icon [name]="col.icon" [size]="16" />
                  }
                </span>
              </button>
            } @else {
              {{ col.label }}
            }
          </th>
        }
      </tr>
    </thead>
    <tbody>
      @for (row of body(); track row.id) {
        <tr
          class="pn-table-row"
          [class.pn-table-row-click]="clickable()"
          [attr.tabindex]="clickable() ? 0 : null"
          (click)="rowClick.emit(row.row)"
          (keydown)="rowKeydown($event, row.row)"
        >
          @for (cell of row.cells; track cell.key) {
            <td class="pn-table-td" [class.pn-table-end]="cell.end">
              @if (cell.template) {
                <ng-container
                  [ngTemplateOutlet]="cell.template"
                  [ngTemplateOutletContext]="{ $implicit: row.row }"
                />
              } @else {
                {{ cell.text }}
              }
            </td>
          }
        </tr>
      } @empty {
        <tr class="pn-table-row">
          <td class="pn-table-td pn-table-empty" [attr.colspan]="columns().length || 1">
            <ng-content select="[pnEmpty]">{{ i18n.texts().noEntries }}</ng-content>
          </td>
        </tr>
      }
    </tbody>
  </table>`,
})
export class PnTable<T = unknown> {
  readonly columns = input.required<PnTableColumn<T>[]>();
  readonly rows = input.required<T[]>();
  /** Field or function that identifies a row; by default its position. */
  readonly rowKey = input<string | ((row: T) => string | number)>();
  readonly sort = input<PnTableSort>();
  readonly label = input.required<string>();
  /** Column and direction the person asks for. */
  readonly sortChange = output<PnTableSort>();
  readonly rowClick = output<T>();

  protected readonly i18n = inject(PnI18n);
  protected readonly scrolls = signal(false);
  private readonly listeners = signal(0);
  protected readonly clickable = computed(() => this.listeners() > 0);

  protected readonly heads = computed(() => {
    const sort = this.sort();
    return this.columns().map((col) => {
      const dir = col.sortable && sort?.key === col.key ? sort.dir : undefined;
      return {
        key: col.key,
        label: col.label,
        end: col.align === 'end',
        sortable: !!col.sortable,
        width: typeof col.width === 'number' ? `${col.width}px` : (col.width ?? null),
        ariaSort: dir
          ? dir === 'desc'
            ? 'descending'
            : 'ascending'
          : col.sortable
            ? 'none'
            : null,
        icon: dir ? (dir === 'desc' ? 'chevron-down' : 'chevron-up') : null,
      };
    });
  });
  protected readonly body = computed(() => {
    const columns = this.columns();
    return this.rows().map((row, i) => ({
      row,
      id: this.rowId(row, i),
      cells: columns.map((col) => ({
        key: col.key,
        end: col.align === 'end',
        text: typeof col.render === 'function' ? col.render(row) : field(row, col.key),
        template: asTemplate<{ $implicit: T }>(col.render),
      })),
    }));
  });

  constructor() {
    this.countListeners();
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const check = () => this.scrolls.set(host.scrollWidth > host.clientWidth + 1);
      check();
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(check);
      observer.observe(host);
      if (host.firstElementChild) observer.observe(host.firstElementChild);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected sortBy(key: string): void {
    const sort = this.sort();
    this.sortChange.emit({ key, dir: sort?.key === key && sort.dir !== 'desc' ? 'desc' : 'asc' });
  }
  /** Keys pressed on a control inside a cell belong to that control, not to the row. */
  protected rowKeydown(e: KeyboardEvent, row: T): void {
    if (!this.clickable() || e.target !== e.currentTarget) return;
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    this.rowClick.emit(row);
  }

  private rowId(row: T, i: number): unknown {
    const key = this.rowKey();
    if (typeof key === 'function') return key(row);
    return key ? field(row, key) : i;
  }
  /** An output does not tell whether anybody listens, so its subscriptions are counted here. */
  private countListeners(): void {
    const subscribe = this.rowClick.subscribe.bind(this.rowClick);
    this.rowClick.subscribe = (callback): OutputRefSubscription => {
      const subscription = subscribe(callback);
      this.listeners.update((n) => n + 1);
      let active = true;
      return {
        unsubscribe: () => {
          subscription.unsubscribe();
          if (active) this.listeners.update((n) => n - 1);
          active = false;
        },
      };
    };
  }
}

function field(row: unknown, key: string): unknown {
  return (row as Record<string, unknown> | null | undefined)?.[key];
}
