import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnSegmented } from '../segmented/segmented.component';
import { PnFieldGroup } from './field-group.component';

const TYPES = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
];

const meta: Meta<PnFieldGroup> = {
  title: 'Components/FieldGroup',
  component: PnFieldGroup,
  decorators: [moduleMetadata({ imports: [PnSegmented, PnFieldGroup] })],
  parameters: {
    docs: {
      description: {
        component:
          'Visible label above controls without a label of their own: `<pn-field-group label="Type"><pn-segmented … /></pn-field-group>`. `label`, `hint` and `error` are texts or the slots `pnLabel`, `pnHint`, `pnError`. An error replaces the hint in the same place.',
      },
    },
  },
};
export default meta;

/** Label only, hint, error, slots, and two controls in one group. */
export const Overview: StoryObj<PnFieldGroup> = {
  render: () => ({
    props: { types: TYPES },
    styles: [`.ov { display: grid; gap: var(--space-4); max-width: 420px; color: var(--ink); }`],
    template: `<div class="ov">
      <pn-field-group label="Type">
        <pn-segmented [options]="types" value="expense" label="Type" />
      </pn-field-group>
      <pn-field-group label="Direction" hint="Decides where the booking appears.">
        <pn-segmented [options]="types" value="income" label="Direction" />
      </pn-field-group>
      <pn-field-group label="Kind" hint="Not shown" error="Choose a kind.">
        <pn-segmented [options]="types" label="Kind" />
      </pn-field-group>
      <pn-field-group>
        <span pnLabel>Two controls</span>
        <span pnHint>Hint with <strong>emphasis</strong></span>
        <pn-segmented [options]="types" value="expense" label="First control" />
        <pn-segmented [options]="types" value="income" label="Second control" />
      </pn-field-group>
    </div>`,
  }),
};
