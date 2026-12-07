import { Component, TemplateRef, computed, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import { PnTable, type PnTableColumn, type PnTableSort } from './table.component';

interface Booking {
  id: string;
  name: string;
  amount: number;
}

const ROWS: Booking[] = [
  { id: 'a', name: 'Rent', amount: 1284.5 },
  { id: 'b', name: 'Groceries', amount: 72 },
];

@Component({
  imports: [PnTable],
  template: `<ng-template #cell let-row>
      <button type="button" class="inner">{{ row.name }}!</button>
    </ng-template>
    <pn-table
      class="app-own"
      label="Bookings"
      rowKey="id"
      [columns]="columns()"
      [rows]="rows()"
      [(sort)]="sort"
      (rowClick)="clicked.push($event)"
    />`,
})
class Host {
  private readonly cell = viewChild.required<TemplateRef<{ $implicit: Booking }>>('cell');
  readonly columns = computed<PnTableColumn<Booking>[]>(() => [
    { key: 'name', label: 'Name', sortable: true, width: 180 },
    {
      key: 'amount',
      label: 'Amount',
      align: 'end',
      sortable: true,
      width: '30%',
      render: (row) => `€${row.amount.toFixed(2)}`,
    },
    { key: 'id', label: 'ID' },
    { key: 'more', label: 'More', render: this.cell() },
  ]);
  readonly rows = signal(ROWS);
  readonly sort = signal<PnTableSort | undefined>(undefined);
  readonly clicked: Booking[] = [];
}

@Component({
  imports: [PnTable],
  template: `<pn-table label="Plain" [columns]="columns" [rows]="rows" [rowKey]="rowKey" />
    <pn-table label="Empty" [columns]="columns" [rows]="[]" />
    <pn-table label="Own empty" [columns]="columns" [rows]="[]">
      <b pnEmpty>No bookings in March</b>
    </pn-table>`,
})
class PlainHost {
  readonly columns: PnTableColumn<Booking>[] = [
    { key: 'name', label: 'Name' },
    { key: 'amount', label: 'Amount', align: 'end' },
  ];
  readonly rows = ROWS;
  readonly rowKey = (row: Booking) => row.id;
}

/** `PnTableColumn` without a type argument, as the specification writes it, fits rows of any type. */
@Component({
  imports: [PnTable],
  template: `@if (shown()) {
    <pn-table
      label="Untyped"
      [columns]="columns"
      [rows]="rows"
      [rowKey]="rowKey"
      (rowClick)="open($event)"
    />
  }`,
})
class UntypedHost {
  readonly shown = signal(true);
  readonly columns: PnTableColumn[] = [
    { key: 'amount', label: 'Amount', render: (row) => row.amount * 2 },
  ];
  readonly rows = ROWS;
  readonly rowKey = (row: Booking) => row.id;
  readonly opened: string[] = [];
  open(row: Booking) {
    this.opened.push(row.id);
  }
}

class ResizeObserverStub {
  static instances: ResizeObserverStub[] = [];
  readonly targets: Element[] = [];
  disconnected = false;
  constructor(readonly callback: () => void) {
    ResizeObserverStub.instances.push(this);
  }
  observe(el: Element) {
    this.targets.push(el);
  }
  disconnect() {
    this.disconnected = true;
  }
}

async function render<T>(type: new () => T) {
  TestBed.inject(PnI18n).setLang('en');
  const fixture = TestBed.createComponent(type);
  document.body.appendChild(fixture.nativeElement as HTMLElement);
  fixture.autoDetectChanges();
  await fixture.whenStable();
  const tables = Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('pn-table'),
  );
  const el = tables[0]!;
  const heads = () => Array.from(el.querySelectorAll<HTMLElement>('thead th'));
  const rows = () => Array.from(el.querySelectorAll<HTMLElement>('tbody tr'));
  const cells = (row: number) => Array.from(rows()[row]!.querySelectorAll<HTMLElement>('td'));
  const key = (target: Element, k: string) => {
    const event = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
  };
  return { fixture, host: fixture.componentInstance, el, tables, heads, rows, cells, key };
}

describe('PnTable', () => {
  const initialLang = document.documentElement.lang;
  afterEach(() => {
    document.documentElement.lang = initialLang;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    ResizeObserverStub.instances = [];
  });

  it('is a named native table with column headers', async () => {
    const { el, heads, cells } = await render(Host);
    expect(el.className.split(' ').sort()).toEqual(['app-own', 'pn-table-wrap']);
    expect(getComputedStyle(el).display).toBe('block');
    const table = el.querySelector(':scope > table.pn-table');
    expect(table?.getAttribute('aria-label')).toBe('Bookings');
    expect(heads().map((h) => h.getAttribute('scope'))).toEqual(['col', 'col', 'col', 'col']);
    expect(heads().map((h) => h.textContent?.trim())).toEqual(['Name', 'Amount', 'ID', 'More']);
    expect(heads().map((h) => h.style.width)).toEqual(['180px', '30%', '', '']);
    const end = (list: HTMLElement[]) => list.map((c) => c.classList.contains('pn-table-end'));
    expect(end(heads())).toEqual([false, true, false, false]);
    expect(end(cells(0))).toEqual([false, true, false, false]);
  });

  it('shows the field, the result of render or the template of a column', async () => {
    const { cells } = await render(Host);
    expect(cells(0).map((c) => c.textContent?.trim())).toEqual(['Rent', '€1284.50', 'a', 'Rent!']);
    expect(cells(1)[3]?.querySelector('button.inner')?.textContent).toBe('Groceries!');
  });

  it('reports sorting and shows it, but never reorders the rows itself', async () => {
    const { fixture, host, heads, cells } = await render(Host);
    const button = (i: number) => heads()[i]!.querySelector<HTMLButtonElement>('.pn-table-sort');
    const aria = () => heads().map((h) => h.getAttribute('aria-sort'));
    const icon = (i: number) => heads()[i]!.querySelector('.pn-table-sort-icon path');
    expect(aria()).toEqual(['none', 'none', null, null]);
    expect(button(0)?.type).toBe('button');
    expect(heads()[0]?.classList).toContain('pn-table-th-sort');
    expect(button(2)).toBeNull();
    expect(icon(0)).toBeNull();
    button(0)?.click();
    await fixture.whenStable();
    expect(host.sort()).toEqual({ key: 'name', dir: 'asc' });
    expect(aria()).toEqual(['ascending', 'none', null, null]);
    expect(icon(0)?.getAttribute('d')).toBe(PN_ICON_PATHS['chevron-up']);
    button(0)?.click();
    await fixture.whenStable();
    expect(host.sort()).toEqual({ key: 'name', dir: 'desc' });
    expect(aria()[0]).toBe('descending');
    expect(icon(0)?.getAttribute('d')).toBe(PN_ICON_PATHS['chevron-down']);
    button(0)?.click();
    await fixture.whenStable();
    expect(host.sort()).toEqual({ key: 'name', dir: 'asc' });
    expect(cells(0)[0]?.textContent?.trim()).toBe('Rent'); // ascending would start with Groceries
    button(1)?.click();
    await fixture.whenStable();
    expect(host.sort()).toEqual({ key: 'amount', dir: 'asc' });
    expect(aria()).toEqual(['none', 'ascending', null, null]);
  });

  it('reports clicks, Enter and Space on a row', async () => {
    const { host, rows, key } = await render(Host);
    expect(rows().map((r) => r.tabIndex)).toEqual([0, 0]);
    expect(rows()[0]?.classList).toContain('pn-table-row-click');
    rows()[1]?.click();
    expect(key(rows()[0]!, 'Enter').defaultPrevented).toBe(true);
    expect(key(rows()[0]!, ' ').defaultPrevented).toBe(true);
    expect(key(rows()[0]!, 'a').defaultPrevented).toBe(false);
    expect(host.clicked.map((r) => r.id)).toEqual(['b', 'a', 'a']);
  });

  it('leaves keys on a control inside a cell to that control', async () => {
    const { host, el, key } = await render(Host);
    expect(key(el.querySelector('.inner')!, 'Enter').defaultPrevented).toBe(false);
    expect(host.clicked).toEqual([]);
  });

  it('has plain rows while nobody listens to rowClick', async () => {
    const { rows, key } = await render(PlainHost);
    expect(rows()[0]?.className).toBe('pn-table-row');
    expect(rows()[0]?.hasAttribute('tabindex')).toBe(false);
    expect(key(rows()[0]!, 'Enter').defaultPrevented).toBe(false);
  });

  it('takes columns without a type argument, also when the table appears later', async () => {
    const { fixture, host } = await render(UntypedHost);
    const row = () => (fixture.nativeElement as HTMLElement).querySelector('tbody tr');
    host.shown.set(false);
    await fixture.whenStable();
    expect(row()).toBeNull();
    host.shown.set(true);
    await fixture.whenStable();
    expect(row()?.textContent?.trim()).toBe('2569');
    expect(row()?.getAttribute('tabindex')).toBe('0');
    row()?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(host.opened).toEqual(['a']);
  });

  it('makes rows plain again when the last listener leaves', async () => {
    const { fixture, rows } = await render(PlainHost);
    const table = fixture.debugElement.query(By.directive(PnTable))
      .componentInstance as PnTable<Booking>;
    const subscription = table.rowClick.subscribe(() => undefined);
    await fixture.whenStable();
    expect(rows()[0]?.getAttribute('tabindex')).toBe('0');
    subscription.unsubscribe();
    subscription.unsubscribe();
    await fixture.whenStable();
    expect(rows()[0]?.hasAttribute('tabindex')).toBe(false);
    table.rowClick.subscribe(() => undefined);
    await fixture.whenStable();
    expect(rows()[0]?.getAttribute('tabindex')).toBe('0');
  });

  it('keeps the element of a row when the rows are reordered', async () => {
    const { fixture, host, rows } = await render(Host);
    const [first, second] = rows();
    expect(first).toBeDefined();
    host.rows.set([...ROWS].reverse().map((r) => ({ ...r })));
    await fixture.whenStable();
    expect(rows()[0]).toBe(second);
    expect(rows()[1]).toBe(first);
  });

  it('says in one wide cell that there is nothing, in both languages or with own content', async () => {
    const { fixture, tables } = await render(PlainHost);
    const cell = (i: number) => tables[i]!.querySelector<HTMLTableCellElement>('tbody td');
    expect(tables[1]?.querySelectorAll('tbody td')).toHaveLength(1);
    expect(cell(1)?.className).toBe('pn-table-td pn-table-empty');
    expect(cell(1)?.colSpan).toBe(2);
    expect(cell(1)?.textContent?.trim()).toBe('No entries');
    expect(cell(2)?.textContent?.trim()).toBe('No bookings in March');
    TestBed.inject(PnI18n).setLang('de');
    await fixture.whenStable();
    expect(cell(1)?.textContent?.trim()).toBe('Keine Einträge');
  });

  it('becomes a focusable region while it scrolls sideways', async () => {
    vi.stubGlobal('ResizeObserver', ResizeObserverStub);
    let width = 300;
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(() => 500);
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(() => width);
    const { fixture, el } = await render(Host);
    expect(el.getAttribute('role')).toBe('region');
    expect(el.getAttribute('aria-label')).toBe('Bookings');
    expect(el.getAttribute('tabindex')).toBe('0');
    const [observer] = ResizeObserverStub.instances;
    expect(observer?.targets).toEqual([el, el.querySelector('table')]);
    width = 500;
    observer?.callback();
    await fixture.whenStable();
    for (const name of ['role', 'aria-label', 'tabindex'])
      expect(el.hasAttribute(name)).toBe(false);
    fixture.destroy();
    expect(observer?.disconnected).toBe(true);
  });
});
