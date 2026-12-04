import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  model,
  signal,
  type OnInit,
} from '@angular/core';
import { PnI18n } from '../i18n/pn-i18n';
import { PnIcon } from '../icon/icon.component';
import {
  addDays,
  addMonths,
  dayIn,
  daysIn,
  isDay,
  isMonth,
  localToday,
  monthOf,
  toDate,
  weekday,
} from './calendar-dates';

export interface PnCalendarRange {
  from: string;
  /** Missing while only the start is picked. */
  to?: string;
}

/** The keyboard gives up looking for a day that can be picked after about a year. */
const SEEK_DAYS = 370;

/**
 * Pane `Calendar`, a month grid for picking a day or a period:
 * `<pn-calendar [(value)]="day" min="2026-03-01" />` with a day as `YYYY-MM-DD`, or
 * `<pn-calendar mode="range" [(value)]="stay" />` with a `PnCalendarRange`.
 *
 * Without `[(month)]` (`YYYY-MM`) it starts at the month of the value, else at the current month, and pages by
 * itself. In a range the first tap sets the start and the second the end; a tap before the start or on a finished
 * range starts over. Arrow keys move by day and week, Home and End to the ends of the week, Page Up and Page Down
 * by month (with Shift by year). Days that cannot be picked are skipped.
 */
@Component({
  selector: 'pn-calendar',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // The reference is a <div>; a custom element is inline by default.
  styles: 'pn-calendar:where(:not([hidden])) { display: block; }',
  host: { class: 'pn-cal', '(focusin)': 'today.set(now())' },
  template: `<div class="pn-cal-head">
      <div class="pn-cal-title" aria-live="polite" aria-atomic="true">{{ title() }}</div>
      <div class="pn-cal-nav">
        @for (arrow of arrows(); track arrow.by) {
          <button
            type="button"
            class="pn-cal-nav-btn"
            [attr.aria-label]="arrow.label"
            [disabled]="arrow.locked"
            (click)="page(arrow.by)"
          >
            <pn-icon [name]="arrow.icon" [size]="18" />
          </button>
        }
      </div>
    </div>
    <div role="grid" class="pn-cal-grid" [attr.aria-label]="label() || title()">
      <div role="row" class="pn-cal-row">
        @for (name of i18n.texts().weekdays; track $index) {
          <div role="columnheader" class="pn-cal-weekday" [attr.aria-label]="name">
            <abbr [title]="name">{{ i18n.texts().weekdaysShort[$index] }}</abbr>
          </div>
        }
      </div>
      @for (week of weeks(); track $index) {
        <div role="row" class="pn-cal-row">
          @for (day of week; track $index) {
            @if (day) {
              <div
                role="gridcell"
                class="pn-cal-cell"
                [attr.aria-selected]="day.selected || null"
                [attr.aria-disabled]="day.disabled || null"
              >
                <button
                  type="button"
                  class="pn-cal-day"
                  [class]="day.classes"
                  [attr.data-date]="day.iso"
                  [attr.aria-label]="day.label"
                  [attr.tabindex]="day.iso === focusable() ? 0 : -1"
                  [disabled]="day.disabled"
                  (click)="pick(day.iso)"
                  (keydown)="key($event, day.iso)"
                >
                  <span class="pn-cal-num"
                    >{{ day.number }}
                    @if (day.marked) {
                      <span class="pn-cal-mark"></span>
                    }
                  </span>
                </button>
              </div>
            } @else {
              <div role="gridcell" class="pn-cal-cell"></div>
            }
          }
        </div>
      }
    </div>`,
})
export class PnCalendar<
  V extends string | PnCalendarRange = string | PnCalendarRange,
> implements OnInit {
  readonly mode = input<'single' | 'range'>('single');
  /** A day as `YYYY-MM-DD`; with `mode="range"` a `PnCalendarRange`. A value of the other kind selects nothing. */
  readonly value = model<V | null>(null);
  /** The shown month as `YYYY-MM`. */
  readonly month = model<string>();
  /** First day that can be picked; earlier months cannot be opened. */
  readonly min = input<string>();
  /** Last day that can be picked; later months cannot be opened. */
  readonly max = input<string>();
  readonly isDisabled = input<(day: string) => boolean>();
  /** Days that have something: a dot under the number. */
  readonly marked = input<readonly string[]>([]);
  /** What a marked day is called for screen readers instead of “with entry”. */
  readonly markedLabel = input<string>();
  /** Name of the grid for screen readers; by default the shown month. */
  readonly label = input<string>();

  protected readonly i18n = inject(PnI18n);
  protected readonly now = localToday;
  /** Read again on focus and paging, so that an app left open over midnight marks the right day. */
  protected readonly today = signal(localToday());
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly ownMonth = signal('');
  /** The day the keyboard or a tap last landed on. */
  private readonly cursor = signal<string | null>(null);

  private readonly shown = computed(() => {
    const month = this.month();
    return isMonth(month) ? month : this.ownMonth();
  });
  /** The selected span; without `to` a single day or a range that is still open. */
  private readonly selection = computed<{ from?: string; to?: string }>(() => {
    const value = this.value() as string | PnCalendarRange | null | undefined;
    if (this.mode() !== 'range') return isDay(value) ? { from: value } : {};
    if (!value || typeof value === 'string' || !isDay(value.from)) return {};
    return isDay(value.to) && value.to >= value.from
      ? { from: value.from, to: value.to }
      : { from: value.from };
  });
  private readonly limits = computed(() => {
    const min = this.min();
    const max = this.max();
    return { min: isDay(min) ? min : '', max: isDay(max) ? max : '9999-12-31' };
  });
  private readonly formats = computed(() => {
    const format = (options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(this.i18n.locale(), { ...options, timeZone: 'UTC' });
    return {
      month: format({ month: 'long', year: 'numeric' }),
      day: format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    };
  });

  protected readonly title = computed(() => this.formats().month.format(toDate(this.shown())));
  protected readonly arrows = computed(() => {
    const t = this.i18n.texts();
    const locked = (by: number) => this.locked(addMonths(this.shown(), by));
    return [
      { by: -1, icon: 'chevron-left', label: t.previousMonth, locked: locked(-1) },
      { by: 1, icon: 'chevron-right', label: t.nextMonth, locked: locked(1) },
    ];
  });
  /** Only the weeks this month needs; days of neighbouring months stay empty. */
  protected readonly weeks = computed(() => {
    const month = this.shown();
    const offset = weekday(dayIn(month, 1));
    const length = daysIn(month);
    return Array.from({ length: Math.ceil((offset + length) / 7) }, (_, week) =>
      Array.from({ length: 7 }, (_, column) => {
        const number = week * 7 + column - offset + 1;
        return number < 1 || number > length ? null : this.day(month, number, column, length);
      }),
    );
  });
  /** Roving tabindex: where the keyboard was, else the selection, else today, else the first possible day. */
  protected readonly focusable = computed(() => {
    const month = this.shown();
    const { from, to } = this.selection();
    const days = Array.from({ length: daysIn(month) }, (_, i) => dayIn(month, i + 1));
    return [this.cursor(), from, to, this.today(), ...days].find(
      (day) => !!day && monthOf(day) === month && !this.off(day),
    );
  });

  ngOnInit(): void {
    this.ownMonth.set(monthOf(this.selection().from ?? this.today()));
  }

  protected pick(day: string): void {
    this.cursor.set(day);
    if (this.mode() !== 'range') {
      this.value.set(day as V); // the mode says which kind of value the app binds
      return;
    }
    const { from, to } = this.selection();
    this.value.set((from && !to && day >= from ? { from, to: day } : { from: day }) as V);
  }
  protected page(by: number): void {
    this.show(addMonths(this.shown(), by));
    afterNextRender(
      () => {
        // The arrow may be locked now and has dropped the focus: on to the other arrow, else to the grid.
        const active = this.host.ownerDocument.activeElement;
        const dropped =
          !active || active === this.host.ownerDocument.body || active.matches(':disabled');
        if (!dropped || !this.locked(addMonths(this.shown(), by))) return;
        this.host
          .querySelector<HTMLElement>(
            this.locked(addMonths(this.shown(), -by))
              ? '.pn-cal-day[tabindex="0"]'
              : '.pn-cal-nav-btn:not(:disabled)',
          )
          ?.focus();
      },
      { injector: this.injector },
    );
  }
  /** Enter and Space select through the button itself. */
  protected key(e: KeyboardEvent, day: string): void {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const moves: Record<string, () => string | null> = {
      ArrowLeft: () => this.seek(day, -1),
      ArrowRight: () => this.seek(day, 1),
      ArrowUp: () => this.seek(day, -7),
      ArrowDown: () => this.seek(day, 7),
      Home: () => this.edge(day, -1),
      End: () => this.edge(day, 1),
      PageUp: () => this.jump(day, e.shiftKey ? -12 : -1),
      PageDown: () => this.jump(day, e.shiftKey ? 12 : 1),
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    const to = move();
    if (to) this.moveTo(to);
  }

  private day(month: string, number: number, column: number, length: number) {
    const iso = dayIn(month, number);
    const t = this.i18n.texts();
    const { from, to = from } = this.selection();
    const selected = !!from && !!to && iso >= from && iso <= to;
    const start = selected && iso === from;
    const end = selected && iso === to;
    const rowStart = column === 0 || number === 1;
    const rowEnd = column === 6 || number === length;
    // From the centre of the first day to the centre of the last, rounded where a week or the month ends.
    const band = selected && from !== to && !(start && rowEnd) && !(end && rowStart);
    const today = iso === this.today();
    const marked = this.marked().includes(iso);
    return {
      iso,
      number,
      selected,
      marked,
      disabled: this.off(iso),
      label: [
        this.formats().day.format(toDate(iso)),
        today && t.today,
        selected && t.selected,
        marked && (this.markedLabel() || t.withEntry),
      ]
        .filter(Boolean)
        .join(', '),
      classes: {
        'pn-cal-today': today,
        'pn-cal-on': start || end,
        'pn-cal-mid': selected && !start && !end,
        'pn-cal-band': band,
        'pn-cal-band-from': band && start,
        'pn-cal-band-to': band && end,
        'pn-cal-band-l': band && !start && rowStart,
        'pn-cal-band-r': band && !end && rowEnd,
      },
    };
  }
  private outside(day: string): boolean {
    const { min, max } = this.limits();
    return day < min || day > max;
  }
  private off(day: string): boolean {
    return this.outside(day) || !!this.isDisabled()?.(day);
  }
  /** Whether a month lies completely outside min and max. */
  private locked(month: string): boolean {
    const { min, max } = this.limits();
    return month < monthOf(min) || month > monthOf(max);
  }
  private show(month: string): void {
    this.today.set(localToday());
    if (month === this.shown()) return;
    this.ownMonth.set(month);
    this.month.set(month);
  }
  /** The focus goes to that day, the month follows. */
  private moveTo(day: string): void {
    const find = () => this.host.querySelector<HTMLElement>(`[data-date="${day}"]:not([disabled])`);
    this.cursor.set(day);
    this.show(monthOf(day));
    // At once where possible, so that the next key starts from here; another month has to be rendered first.
    const shown = find();
    if (shown) shown.focus();
    else afterNextRender(() => find()?.focus(), { injector: this.injector });
  }
  /** Next day in that direction that can be picked. */
  private seek(day: string, step: number): string | null {
    for (let passed = 0; passed < SEEK_DAYS; passed += Math.abs(step)) {
      day = addDays(day, step);
      if (this.outside(day)) return null;
      if (!this.off(day)) return day;
    }
    return null;
  }
  /** Start or end of the week inside the shown month, else the nearest possible day towards the old one. */
  private edge(day: string, direction: -1 | 1): string {
    const column = weekday(day);
    let to = addDays(day, direction < 0 ? -column : 6 - column);
    while (to !== day && (monthOf(to) !== monthOf(day) || this.off(to)))
      to = addDays(to, -direction);
    return to;
  }
  /** The same day in another month, or the nearest one there that can be picked. */
  private jump(day: string, months: number): string | null {
    const month = addMonths(monthOf(day), months);
    const length = daysIn(month);
    const same = Math.min(Number(day.slice(8)), length);
    for (let i = 0; i < length; i++) {
      for (const number of [same + i, same - i]) {
        if (number >= 1 && number <= length && !this.off(dayIn(month, number)))
          return dayIn(month, number);
      }
    }
    return null;
  }
}
