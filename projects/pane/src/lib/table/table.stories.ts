import type { Meta, StoryObj } from '@storybook/angular';
import { PnTable, type PnTableColumn } from './table.component';

interface Booking {
  id: number;
  date: string;
  name: string;
  category: string;
  amount: string;
}

const ROWS: Booking[] = [
  { id: 1, date: '1 March', name: 'Rent', category: 'Home', amount: '€1,284.50' },
  { id: 2, date: '3 March', name: 'Groceries', category: 'Food', amount: '€72.10' },
  { id: 3, date: '9 March', name: 'Train ticket', category: 'Travel', amount: '€39.00' },
];

const COLUMNS: PnTableColumn<Booking>[] = [
  { key: 'date', label: 'Date', sortable: true, width: 120 },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'category', label: 'Category' },
  { key: 'amount', label: 'Amount', align: 'end', sortable: true },
];

const meta: Meta<PnTable<Booking>> = {
  title: 'Components/Table',
  component: PnTable,
  parameters: {
    docs: {
      description: {
        component:
          'Data table for desktop, from `breakpoint-md` on: `<pn-table label="…" [columns]="c" [rows]="r" rowKey="id" [(sort)]="sort" (rowClick)="open($event)">`. The app sorts `rows`; the table only reports the wish. `render` returns text or is a `TemplateRef` with the row as `$implicit`. Rows are clickable only while something listens to `rowClick`. A table that is too wide scrolls sideways.',
      },
    },
  },
};
export default meta;

/** Sorted and clickable with a template cell, plain, and without entries. */
export const Overview: StoryObj<PnTable<Booking>> = {
  render: () => ({
    props: {
      columns: COLUMNS,
      rows: ROWS,
      sort: { key: 'date', dir: 'asc' },
      open: () => undefined,
    },
    styles: [
      `.ov { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); max-width: 800px; color: var(--ink); }
       .ov-label { color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <span class="ov-label t-caption">sortable and clickable</span>
      <ng-template #name let-row><strong>{{ row.name }}</strong></ng-template>
      <pn-table
        label="Bookings in March"
        rowKey="id"
        [columns]="[columns[0], { key: 'name', label: 'Name', sortable: true, render: name }, columns[2], columns[3]]"
        [rows]="rows"
        [sort]="sort"
        (rowClick)="open()"
      />
      <span class="ov-label t-caption">plain</span>
      <pn-table label="Categories" [columns]="[columns[2], { key: 'amount', label: 'Sum', align: 'end' }]" [rows]="rows" />
      <span class="ov-label t-caption">without entries</span>
      <pn-table label="Bookings in April" [columns]="columns" [rows]="[]" />
      <pn-table label="Bookings in May" [columns]="columns" [rows]="[]">
        <span pnEmpty>No bookings in May</span>
      </pn-table>
    </div>`,
  }),
};
