import { Component, input, linkedSignal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnButton } from '../button/button.component';
import { PnSheetComponent } from '../sheet/sheet.component';
import { PnSortableList, type PnSortMove } from './sortable-list.component';
import { PnSortableRow } from './sortable-row.component';

const SECTIONS = ['Key figures', 'Goals coming due', 'Recent transactions', 'Accounts', 'Budgets'];

/** Keeps the order, as an app does. */
@Component({
  selector: 'pn-story-sections',
  imports: [PnSortableList, PnSortableRow],
  template: `<pn-sortable-list [header]="header()" (moved)="move($event)">
    @for (name of names(); track name) {
      <pn-sortable-row [title]="name" />
    }
  </pn-sortable-list>`,
})
class Sections {
  readonly header = input<string>();
  readonly count = input(5);
  readonly names = linkedSignal(() =>
    Array.from({ length: this.count() }, (_, i) => SECTIONS[i] ?? `Section ${i + 1}`),
  );

  move({ from, to }: PnSortMove): void {
    this.names.update((names) => {
      const next = [...names];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });
  }
}

const meta: Meta<PnSortableList> = {
  title: 'Components/SortableList',
  component: PnSortableList,
  decorators: [moduleMetadata({ imports: [PnButton, PnSheetComponent, PnSortableRow, Sections] })],
  parameters: {
    docs: {
      description: {
        component:
          'List whose rows people put in another order: drag the handle, press the arrow keys, Home or End on it, or tap it for a menu. The app owns the order and renders it in answer to `(moved)`; track the rows by identity, not by `$index`.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnSortableList>;

/** Drag a row by its handle, or use the arrow keys on it. */
export const Playground: Story = {
  render: () => ({
    styles: [`.ov { max-width: 420px; }`],
    template: `<div class="ov"><pn-story-sections header="Sections" /></div>`,
  }),
};

/** With icon, subtitle, value and a long title; disabled; and a single row, which has no handle. */
export const Overview: Story = {
  render: () => ({
    styles: [
      `.ov { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); max-width: 420px; color: var(--ink); }`,
    ],
    template: `<div class="ov">
      <pn-sortable-list header="Accounts" footer="The first account is the default.">
        <pn-sortable-row title="Current account" icon="wallet"><span pnValue>€1,284.50</span></pn-sortable-row>
        <pn-sortable-row title="Savings account" subtitle="For the holiday" icon="banknote" />
        <pn-sortable-row title="A name that is far too long for one line in this list, on a phone and elsewhere" icon="coins" />
      </pn-sortable-list>
      <pn-sortable-list header="Disabled" disabled>
        <pn-sortable-row title="Key figures" />
        <pn-sortable-row title="Recent transactions" />
      </pn-sortable-list>
      <pn-sortable-list header="Only one row">
        <pn-sortable-row title="Key figures" />
      </pn-sortable-list>
    </div>`,
  }),
};

/** In a presented sheet: dragging a row neither pulls nor scrolls the sheet. */
export const InSheet: Story = {
  render: () => ({
    template: `<h1 class="t-large-title">Overview</h1>
    <pn-sheet title="Layout" open [autoFocus]="false">
      <p class="t-body">Drag the sections by the handle to the position you want.</p>
      <pn-story-sections />
      <button pnActions pnButton size="lg" block>Done</button>
      <button pnActions pnButton variant="tinted" size="lg" block>Reset</button>
    </pn-sheet>`,
  }),
};

/** More rows than fit into the sheet: it scrolls while a row is held at its edge. For e2e/sortable-list.spec.ts. */
export const LongInSheet: Story = {
  tags: ['skip-visual'],
  render: () => ({
    template: `<h1 class="t-large-title">Overview</h1>
    <pn-sheet title="Layout" open [autoFocus]="false">
      <pn-story-sections [count]="30" />
      <button pnActions pnButton size="lg" block>Done</button>
    </pn-sheet>`,
  }),
};
