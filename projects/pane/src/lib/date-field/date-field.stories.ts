import { type Meta, type StoryObj } from '@storybook/angular';
import { PnDateField } from './date-field.component';

const meta: Meta<PnDateField> = {
  title: 'Components/DateField',
  component: PnDateField,
  parameters: {
    docs: {
      description: {
        component:
          'Date, time or both with the picker of the device: `<pn-date-field label="From" [(value)]="from" />` or with a form control. Values use the browser format (`2026-11-12`, `14:30`); the display follows the language of the device, not `<html lang>`. Periods are two fields side by side.',
      },
    },
  },
};
export default meta;

/** The three modes, a period, hint, error and disabled. */
export const Overview: StoryObj<PnDateField> = {
  render: () => ({
    styles: [
      `.ov { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); max-width: 420px; color: var(--ink); }
       .ov-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }`,
    ],
    template: `<div class="ov">
      <pn-date-field label="Date" value="2026-11-12" />
      <pn-date-field label="Time" mode="time" value="14:30" />
      <pn-date-field label="Date and time" mode="datetime" value="2026-11-12T14:30" />
      <div class="ov-pair">
        <pn-date-field label="From" value="2026-11-01" max="2026-11-30" />
        <pn-date-field label="To" value="2026-11-30" min="2026-11-01" />
      </div>
      <pn-date-field label="Due" icon="bell" value="2026-12-01" hint="You get a reminder." />
      <pn-date-field label="Start" error="Choose a start date." />
      <pn-date-field label="Locked date" value="2026-01-31" disabled />
    </div>`,
  }),
};
