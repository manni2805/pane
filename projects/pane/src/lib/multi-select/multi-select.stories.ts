import { Directive, ElementRef, afterNextRender, inject } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnMultiSelect } from './multi-select.component';

/** Opens the field with the first render, so that a screenshot never sees it closed. */
// eslint-disable-next-line @angular-eslint/directive-selector -- only for this story
@Directive({ selector: 'pn-multi-select[ovOpen]' })
class OpenAtStart {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly opened = afterNextRender(() =>
    this.host.querySelector<HTMLElement>('.pn-multi-trigger')?.click(),
  );
}

const ACCOUNTS = [
  { value: 'giro', label: 'Giro' },
  { value: 'cash', label: 'Cash' },
  { value: 'savings', label: 'Savings' },
  { value: 'depot', label: 'Depot' },
  { value: 'old', label: 'Closed account', disabled: true },
];

const meta: Meta<PnMultiSelect> = {
  title: 'Components/MultiSelect',
  component: PnMultiSelect,
  decorators: [moduleMetadata({ imports: [OpenAtStart] })],
  parameters: {
    docs: {
      description: {
        component:
          'Several values out of a longer list: `<pn-multi-select label="Accounts" [options]="o" [(value)]="accounts" />` or with a form control. Nothing selected means “all” and shows the placeholder; `summary` replaces “2 selected”. The whole field opens the panel; a press outside, Escape or moving the focus on closes it.',
      },
    },
  },
};
export default meta;

/** Nothing, one and several selected, hint, error, disabled; the last field is open. */
export const Overview: StoryObj<PnMultiSelect> = {
  render: () => ({
    props: {
      accounts: ACCOUNTS,
      summary: (selected: unknown[]) => `${selected.length} accounts`,
    },
    styles: [
      `.ov { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); max-width: 420px; min-height: 840px; align-content: start; color: var(--ink); }`,
    ],
    template: `<div class="ov">
      <pn-multi-select label="Accounts" [options]="accounts" />
      <pn-multi-select label="Payment" [options]="accounts" [value]="['cash']" icon="wallet" hint="Counts towards the total." />
      <pn-multi-select label="Report" [options]="accounts" [value]="['giro', 'cash']" [summary]="summary" />
      <pn-multi-select label="Export" [options]="accounts" placeholder="Choose accounts" error="Choose an account." />
      <pn-multi-select label="Locked" [options]="accounts" [value]="['depot']" disabled />
      <pn-multi-select label="Open" [options]="accounts" [value]="['giro', 'savings']" ovOpen />
    </div>`,
  }),
};
