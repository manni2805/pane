import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnCheckbox } from './checkbox.component';

const meta: Meta<PnCheckbox> = {
  title: 'Components/Checkbox',
  component: PnCheckbox,
  parameters: {
    docs: {
      description: {
        component:
          'Options that take effect only with “Save”, and multiple selection: `<pn-checkbox [(checked)]="news">Receive newsletter</pn-checkbox>` or with a form control. The text is part of the hit area and is phrased positively; without text set `label`. `indeterminate` shows a dash for “Select all” and is set by the app.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnCheckbox>;

/** Off, on, some selected, disabled, a long label that wraps, without visible text, and a disabled form control. */
export const Overview: Story = {
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  render: () => ({
    props: { locked: new FormControl({ value: true, disabled: true }) },
    styles: [`.ov { display: grid; max-width: 358px; color: var(--ink); }`],
    template: `<div class="ov">
      <pn-checkbox [indeterminate]="true">Select all</pn-checkbox>
      <pn-checkbox [checked]="true">Receive newsletter</pn-checkbox>
      <pn-checkbox>Receive offers</pn-checkbox>
      <pn-checkbox>Send a summary of all bookings and changes to every person in the household</pn-checkbox>
      <pn-checkbox disabled>Off, disabled</pn-checkbox>
      <pn-checkbox [checked]="true" disabled>On, disabled</pn-checkbox>
      <pn-checkbox [formControl]="locked">Locked form control</pn-checkbox>
      <pn-checkbox label="Without visible text" />
    </div>`,
  }),
};
