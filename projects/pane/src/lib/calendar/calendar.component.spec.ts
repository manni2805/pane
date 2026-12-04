import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnI18n } from '../i18n/pn-i18n';
import { PnCalendar, type PnCalendarRange } from './calendar.component';

@Component({
  imports: [PnCalendar],
  template: `<pn-calendar
    class="app-own"
    [(value)]="value"
    [(month)]="month"
    [min]="min()"
    [max]="max()"
    [isDisabled]="isDisabled()"
    [marked]="marked()"
    [markedLabel]="markedLabel()"
    [label]="label()"
  />`,
})
class DayHost {
  readonly value = signal<string | null>(null);
  readonly month = signal<string | undefined>('2026-03');
  readonly min = signal<string | undefined>(undefined);
  readonly max = signal<string | undefined>(undefined);
  readonly isDisabled = signal<((day: string) => boolean) | undefined>(undefined);
  readonly marked = signal<string[]>([]);
  readonly markedLabel = signal<string | undefined>(undefined);
  readonly label = signal<string | undefined>(undefined);
}

@Component({
  imports: [PnCalendar],
  template: `<pn-calendar mode="range" [(value)]="value" (monthChange)="months.push($event)" />`,
})
class RangeHost {
  readonly value = signal<PnCalendarRange | null>({ from: '2026-03-12', to: '2026-03-17' });
  readonly months: (string | undefined)[] = [];
}

async function render<T>(type: new () => T, change?: (host: T) => void) {
  TestBed.inject(PnI18n).setLang('en');
  const fixture = TestBed.createComponent(type);
  document.body.appendChild(fixture.nativeElement as HTMLElement);
  change?.(fixture.componentInstance);
  fixture.autoDetectChanges();
  await fixture.whenStable();
  const el = (fixture.nativeElement as HTMLElement).querySelector('pn-calendar') as HTMLElement;
  const day = (iso: string) => el.querySelector<HTMLButtonElement>(`button[data-date="${iso}"]`)!;
  const nav = () => Array.from(el.querySelectorAll<HTMLButtonElement>('.pn-cal-nav-btn'));
  const title = () => el.querySelector('.pn-cal-title')?.textContent?.trim();
  const act = async (run: () => void) => {
    run();
    await fixture.whenStable();
  };
  const key = async (k: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true,
      ...init,
    });
    document.activeElement?.dispatchEvent(event);
    await fixture.whenStable();
    return event;
  };
  const focused = () => document.activeElement?.getAttribute('data-date');
  const tabbable = () =>
    Array.from(el.querySelectorAll('.pn-cal-day[tabindex="0"]')).map((d) =>
      d.getAttribute('data-date'),
    );
  const host = fixture.componentInstance;
  return { fixture, host, el, day, nav, title, act, key, focused, tabbable };
}

describe('PnCalendar', () => {
  const initialLang = document.documentElement.lang;
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 2, 20, 10) });
  });
  afterEach(() => {
    document.documentElement.lang = initialLang;
    vi.useRealTimers();
  });

  describe('grid', () => {
    it('shows the weeks of the month from Monday on', async () => {
      const { el, day } = await render(DayHost);
      expect(el.className.split(' ').sort()).toEqual(['app-own', 'pn-cal']);
      expect(getComputedStyle(el).display).toBe('block');
      const rows = Array.from(el.querySelectorAll('[role="grid"] > .pn-cal-row[role="row"]'));
      // 1 March 2026 is a Sunday, so the 31 days need six weeks; the first row holds the weekdays
      expect(rows).toHaveLength(7);
      expect(rows.map((r) => r.children.length)).toEqual([7, 7, 7, 7, 7, 7, 7]);
      expect(el.querySelectorAll('.pn-cal-day')).toHaveLength(31);
      expect(rows[1]?.children[6]?.contains(day('2026-03-01'))).toBe(true);
      expect(rows[1]?.children[0]?.childElementCount).toBe(0);
      expect(rows[6]?.children[1]?.contains(day('2026-03-31'))).toBe(true);
    });

    it('needs only four weeks when February starts on a Monday', async () => {
      const { el } = await render(DayHost, (h) => h.month.set('2027-02'));
      expect(el.querySelectorAll('.pn-cal-row')).toHaveLength(5);
      expect(el.querySelectorAll('.pn-cal-day')).toHaveLength(28);
    });

    it('names month, weekdays and days in both languages', async () => {
      const { el, title, day, nav, act } = await render(DayHost);
      const grid = el.querySelector('[role="grid"]');
      const weekday = () => el.querySelector('[role="columnheader"]');
      expect(title()).toBe('March 2026');
      expect(grid?.getAttribute('aria-label')).toBe('March 2026');
      expect(weekday()?.getAttribute('aria-label')).toBe('Monday');
      expect(weekday()?.querySelector('abbr')?.textContent).toBe('Mon');
      expect(day('2026-03-12').getAttribute('aria-label')).toMatch(/^Thursday,? 12 March 2026$/);
      expect(nav().map((b) => b.getAttribute('aria-label'))).toEqual([
        'Previous month',
        'Next month',
      ]);
      await act(() => TestBed.inject(PnI18n).setLang('de'));
      expect(title()).toBe('März 2026');
      expect(weekday()?.querySelector('abbr')?.textContent).toBe('Mo');
      expect(weekday()?.getAttribute('aria-label')).toBe('Montag');
      expect(day('2026-03-12').getAttribute('aria-label')).toBe('Donnerstag, 12. März 2026');
      expect(nav()[1]?.getAttribute('aria-label')).toBe('Nächster Monat');
    });

    it('takes a name for the grid and announces the month', async () => {
      const { el } = await render(DayHost, (h) => h.label.set('Arrival'));
      expect(el.querySelector('[role="grid"]')?.getAttribute('aria-label')).toBe('Arrival');
      expect(el.querySelector('.pn-cal-title')?.getAttribute('aria-live')).toBe('polite');
    });

    it('marks today, also for screen readers', async () => {
      const { el, day, act } = await render(DayHost);
      expect(el.querySelectorAll('.pn-cal-today')).toHaveLength(1);
      expect(day('2026-03-20').classList).toContain('pn-cal-today');
      expect(day('2026-03-20').getAttribute('aria-label')).toMatch(/2026, today$/);
      await act(() => TestBed.inject(PnI18n).setLang('de'));
      expect(day('2026-03-20').getAttribute('aria-label')).toBe('Freitag, 20. März 2026, heute');
    });

    it('marks the new day as today when the app stays open over midnight', async () => {
      const { day, act } = await render(DayHost);
      vi.setSystemTime(new Date(2026, 2, 21, 0, 5));
      await act(() => day('2026-03-21').focus());
      expect(day('2026-03-21').classList).toContain('pn-cal-today');
      expect(day('2026-03-20').classList).not.toContain('pn-cal-today');
    });

    it('puts a dot under marked days and says so', async () => {
      const { el, day, act, host } = await render(DayHost, (h) => h.marked.set(['2026-03-05']));
      expect(el.querySelectorAll('.pn-cal-mark')).toHaveLength(1);
      expect(day('2026-03-05').querySelector('.pn-cal-num > .pn-cal-mark')).not.toBeNull();
      expect(day('2026-03-05').getAttribute('aria-label')).toMatch(/2026, with entry$/);
      await act(() => host.markedLabel.set('booked'));
      expect(day('2026-03-05').getAttribute('aria-label')).toMatch(/2026, booked$/);
    });
  });

  describe('picking a day', () => {
    it('selects the day', async () => {
      const { host, el, day, act } = await render(DayHost);
      const cell = () => day('2026-03-12').parentElement;
      expect(cell()?.hasAttribute('aria-selected')).toBe(false);
      await act(() => day('2026-03-12').click());
      expect(host.value()).toBe('2026-03-12');
      expect(cell()?.getAttribute('role')).toBe('gridcell');
      expect(cell()?.getAttribute('aria-selected')).toBe('true');
      expect(day('2026-03-12').classList).toContain('pn-cal-on');
      expect(day('2026-03-12').getAttribute('aria-label')).toMatch(/2026, selected$/);
      expect(el.querySelectorAll('.pn-cal-on')).toHaveLength(1);
      expect(el.querySelector('.pn-cal-band')).toBeNull();
    });

    it('ignores a value of the wrong kind', async () => {
      const { el } = await render(DayHost, (h) => h.value.set('12.03.2026'));
      expect(el.querySelectorAll('.pn-cal-day')).toHaveLength(31);
      expect(el.querySelector('.pn-cal-on')).toBeNull();
    });

    it('locks days outside min and max and those of isDisabled, and the arrows', async () => {
      const { day, nav, host, act } = await render(DayHost, (h) => {
        h.min.set('2026-03-05');
        h.max.set('2026-04-10');
        h.isDisabled.set((d) => d === '2026-03-10');
      });
      expect([day('2026-03-04').disabled, day('2026-03-05').disabled]).toEqual([true, false]);
      expect(day('2026-03-10').disabled).toBe(true);
      expect(day('2026-03-10').parentElement?.getAttribute('aria-disabled')).toBe('true');
      expect(nav().map((b) => b.disabled)).toEqual([true, false]);
      await act(() => host.month.set('2026-04'));
      expect([day('2026-04-10').disabled, day('2026-04-11').disabled]).toEqual([false, true]);
      expect(nav().map((b) => b.disabled)).toEqual([false, true]);
    });
  });

  describe('months', () => {
    it('pages with the arrows through the model', async () => {
      const { host, title, nav, act } = await render(DayHost);
      await act(() => nav()[1]?.click());
      expect(host.month()).toBe('2026-04');
      expect(title()).toBe('April 2026');
      await act(() => nav()[0]?.click());
      await act(() => nav()[0]?.click());
      expect(title()).toBe('February 2026');
    });

    it('starts at the month of the value, else at the current month, and pages by itself', async () => {
      const own = await render(DayHost, (h) => h.month.set(undefined));
      expect(own.title()).toBe('March 2026');
      own.fixture.destroy();
      const { title, nav, act, host } = await render(RangeHost, (h) =>
        h.value.set({ from: '2026-12-30' }),
      );
      expect(title()).toBe('December 2026');
      await act(() => nav()[1]?.click());
      expect(title()).toBe('January 2027');
      expect(host.months).toEqual(['2027-01']);
    });

    it('hands the focus on when the arrow it was on gets locked', async () => {
      const { nav, act, host } = await render(DayHost, (h) => h.max.set('2026-04-30'));
      nav()[1]?.focus();
      await act(() => nav()[1]?.click());
      expect(nav()[1]?.disabled).toBe(true);
      expect(document.activeElement).toBe(nav()[0]);
      await act(() => {
        host.month.set('2026-03');
        host.min.set('2026-04-01');
      });
      nav()[1]?.focus();
      await act(() => nav()[1]?.click());
      expect(nav().map((b) => b.disabled)).toEqual([true, true]);
      expect(document.activeElement?.getAttribute('data-date')).toBe('2026-04-01');
    });
  });

  describe('keyboard', () => {
    it('keeps one day in the tab order: selection, else today, else the first possible one', async () => {
      const { host, act, tabbable } = await render(DayHost);
      expect(tabbable()).toEqual(['2026-03-20']);
      await act(() => host.value.set('2026-03-12'));
      expect(tabbable()).toEqual(['2026-03-12']);
      await act(() => host.month.set('2026-05'));
      expect(tabbable()).toEqual(['2026-05-01']);
      await act(() => host.min.set('2026-05-04'));
      expect(tabbable()).toEqual(['2026-05-04']);
    });

    it('moves by day, week and to the ends of the week', async () => {
      const { day, key, focused, tabbable } = await render(DayHost);
      day('2026-03-11').focus();
      expect((await key('ArrowRight')).defaultPrevented).toBe(true);
      expect(focused()).toBe('2026-03-12');
      await key('ArrowLeft');
      await key('ArrowLeft');
      expect(focused()).toBe('2026-03-10');
      await key('ArrowDown');
      expect(focused()).toBe('2026-03-17');
      expect(tabbable()).toEqual(['2026-03-17']);
      await key('ArrowUp');
      expect(focused()).toBe('2026-03-10');
      await key('Home');
      expect(focused()).toBe('2026-03-09');
      await key('End');
      expect(focused()).toBe('2026-03-15');
      expect((await key('a')).defaultPrevented).toBe(false);
      expect((await key('ArrowLeft', { ctrlKey: true })).defaultPrevented).toBe(false);
      expect(focused()).toBe('2026-03-15');
    });

    it('loses no key when several arrive before the next rendering', async () => {
      const { day, fixture, focused } = await render(DayHost);
      day('2026-03-10').focus();
      for (let i = 0; i < 3; i++)
        document.activeElement?.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
        );
      await fixture.whenStable();
      expect(focused()).toBe('2026-03-13');
    });

    it('stays inside the month with Home and End', async () => {
      const { day, key, focused } = await render(DayHost);
      day('2026-03-31').focus();
      await key('End');
      expect(focused()).toBe('2026-03-31');
      day('2026-03-01').focus();
      await key('Home');
      expect(focused()).toBe('2026-03-01');
    });

    it('takes the focus along into other months and years', async () => {
      const { day, key, focused, title, host } = await render(DayHost);
      day('2026-03-31').focus();
      await key('ArrowRight');
      expect(focused()).toBe('2026-04-01');
      expect(host.month()).toBe('2026-04');
      await key('ArrowLeft');
      await key('PageDown');
      expect(focused()).toBe('2026-04-30'); // April has no 31st
      await key('PageUp', { shiftKey: true });
      expect(focused()).toBe('2025-04-30');
      expect(title()).toBe('April 2025');
      await key('PageDown', { shiftKey: true });
      await key('PageUp');
      expect(focused()).toBe('2026-03-30');
    });

    it('takes the later of two equally near days when a day is locked in the other month', async () => {
      const { day, key, focused } = await render(DayHost, (h) =>
        h.isDisabled.set((d) => d === '2026-04-10'),
      );
      day('2026-03-10').focus();
      await key('PageDown');
      expect(focused()).toBe('2026-04-11');
    });

    it('skips locked days and stops at min and max', async () => {
      const { day, key, focused } = await render(DayHost, (h) => {
        h.min.set('2026-03-09');
        h.max.set('2026-03-20');
        h.isDisabled.set((d) => ['2026-03-12', '2026-03-13', '2026-03-15'].includes(d));
      });
      day('2026-03-11').focus();
      await key('ArrowRight');
      expect(focused()).toBe('2026-03-14');
      await key('End');
      expect(focused()).toBe('2026-03-14');
      day('2026-03-09').focus();
      await key('ArrowLeft');
      await key('ArrowUp');
      expect(focused()).toBe('2026-03-09');
      await key('PageDown');
      expect(focused()).toBe('2026-03-09');
    });
  });

  describe('range', () => {
    const marks = (b: HTMLElement) =>
      Array.from(b.classList)
        .filter((c) => c !== 'pn-cal-day')
        .sort();

    it('draws inverted ends and a band between them, rounded at the ends of a week', async () => {
      const { day } = await render(RangeHost); // Thursday 12 to Tuesday 17
      expect(marks(day('2026-03-11'))).toEqual([]);
      expect(marks(day('2026-03-12'))).toEqual(['pn-cal-band', 'pn-cal-band-from', 'pn-cal-on']);
      expect(marks(day('2026-03-13'))).toEqual(['pn-cal-band', 'pn-cal-mid']);
      expect(marks(day('2026-03-15'))).toEqual(['pn-cal-band', 'pn-cal-band-r', 'pn-cal-mid']);
      expect(marks(day('2026-03-16'))).toEqual(['pn-cal-band', 'pn-cal-band-l', 'pn-cal-mid']);
      expect(marks(day('2026-03-17'))).toEqual(['pn-cal-band', 'pn-cal-band-to', 'pn-cal-on']);
      expect(day('2026-03-14').parentElement?.getAttribute('aria-selected')).toBe('true');
    });

    it('draws no band on an end that has nothing beside it in its week', async () => {
      const { day } = await render(RangeHost, (h) =>
        h.value.set({ from: '2026-03-15', to: '2026-03-16' }),
      );
      expect(marks(day('2026-03-15'))).toEqual(['pn-cal-on']);
      expect(marks(day('2026-03-16'))).toEqual(['pn-cal-on']);
    });

    it('sets the start, then the end, and starts over on a finished range or before the start', async () => {
      const { host, el, day, act } = await render(RangeHost);
      await act(() => day('2026-03-10').click());
      expect(host.value()).toEqual({ from: '2026-03-10' });
      expect(el.querySelectorAll('.pn-cal-on')).toHaveLength(1);
      await act(() => day('2026-03-05').click());
      expect(host.value()).toEqual({ from: '2026-03-05' });
      await act(() => day('2026-03-08').click());
      expect(host.value()).toEqual({ from: '2026-03-05', to: '2026-03-08' });
      await act(() => day('2026-03-02').click());
      expect(host.value()).toEqual({ from: '2026-03-02' });
    });

    it('rounds the band where the month ends and takes one day as start and end', async () => {
      const { host, el, day, act } = await render(RangeHost, (h) =>
        h.value.set({ from: '2026-04-28', to: '2026-05-06' }),
      );
      expect(marks(day('2026-04-30'))).toEqual(['pn-cal-band', 'pn-cal-band-r', 'pn-cal-mid']);
      await act(() => el.querySelectorAll<HTMLButtonElement>('.pn-cal-nav-btn')[1]?.click());
      expect(marks(day('2026-05-01'))).toEqual(['pn-cal-band', 'pn-cal-band-l', 'pn-cal-mid']);
      await act(() => day('2026-05-20').click());
      await act(() => day('2026-05-20').click());
      expect(host.value()).toEqual({ from: '2026-05-20', to: '2026-05-20' });
      expect(marks(day('2026-05-20'))).toEqual(['pn-cal-on']);
    });

    it('keeps the tapped day in the tab order, and the end where only that is shown', async () => {
      const { day, el, act, tabbable } = await render(RangeHost, (h) =>
        h.value.set({ from: '2026-04-28', to: '2026-05-06' }),
      );
      await act(() => el.querySelectorAll<HTMLButtonElement>('.pn-cal-nav-btn')[1]?.click());
      expect(tabbable()).toEqual(['2026-05-06']);
      await act(() => day('2026-05-10').click());
      await act(() => day('2026-05-20').click());
      expect(tabbable()).toEqual(['2026-05-20']);
    });

    it('ignores an end before the start', async () => {
      const { el, day } = await render(RangeHost, (h) =>
        h.value.set({ from: '2026-03-12', to: '2026-03-01' }),
      );
      expect(el.querySelectorAll('.pn-cal-on')).toHaveLength(1);
      expect(day('2026-03-12').classList).toContain('pn-cal-on');
    });
  });
});
