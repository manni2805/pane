import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnRadioGroup, type PnRadioOption } from './radio-group.component';

const DELIVERY: PnRadioOption[] = [
  { value: 'standard', label: 'Standard delivery' },
  { value: 'express', label: 'Express delivery on the next working day, with a signature' },
  { value: 'pickup', label: 'Pick up (not available)', disabled: true },
];

const meta: Meta<PnRadioGroup> = {
  title: 'Components/RadioGroup',
  component: PnRadioGroup,
  parameters: {
    docs: {
      description: {
        component:
          'Exactly one of two to six options below each other: `<pn-radio-group [options]="o" [(value)]="v" label="…" />` or with a form control. Arrow keys change the selection. Two to five short, equal views are a Segmented; more than six options belong in a List.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnRadioGroup>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the states. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: { options: DELIVERY, value: 'standard', label: 'Delivery', disabled: false },
};

/** One option selected and one disabled, nothing selected yet, a disabled group and a disabled form control. */
export const Overview: Story = {
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  render: () => ({
    props: {
      delivery: DELIVERY,
      payment: [
        { value: 'invoice', label: 'Invoice' },
        { value: 'debit', label: 'Direct debit' },
      ],
      locked: new FormControl({ value: 'debit', disabled: true }),
    },
    styles: [
      `.ov { display: grid; gap: var(--space-5); max-width: 358px; color: var(--ink); }
       .ov-label { color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <div>
        <span class="ov-label t-caption">selected, with a disabled option</span>
        <pn-radio-group [options]="delivery" value="express" label="Delivery" />
      </div>
      <div>
        <span class="ov-label t-caption">nothing selected yet</span>
        <pn-radio-group [options]="payment" label="Payment" />
      </div>
      <div>
        <span class="ov-label t-caption">disabled</span>
        <pn-radio-group [options]="payment" value="invoice" label="Payment, disabled" disabled />
      </div>
      <div>
        <span class="ov-label t-caption">disabled form control</span>
        <pn-radio-group [options]="payment" [formControl]="locked" label="Payment, locked" />
      </div>
    </div>`,
  }),
};
