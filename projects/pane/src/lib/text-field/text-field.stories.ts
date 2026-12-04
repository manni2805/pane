import { type Meta, type StoryObj } from '@storybook/angular';
import { PnTextField } from './text-field.component';

const meta: Meta<PnTextField> = {
  title: 'Components/TextField',
  component: PnTextField,
  parameters: {
    docs: {
      description: {
        component:
          'Single-line field with a visible label: `<pn-text-field label="Name" [(value)]="name" />` or with a form control. The placeholder is only an example. An error replaces the hint and says what to do. Sits on `bg` or `surface`, not on glass.',
      },
    },
  },
};
export default meta;

/** Empty, filled, hint, icon, error, read-only and disabled. */
export const Overview: StoryObj<PnTextField> = {
  render: () => ({
    styles: [`.ov { display: grid; gap: var(--space-4); max-width: 420px; color: var(--ink); }`],
    template: `<div class="ov">
      <pn-text-field label="Name" placeholder="e.g. Rent" />
      <pn-text-field label="Account" value="Household" icon="wallet" />
      <pn-text-field label="Amount" value="12.50" inputmode="decimal" hint="Balance afterwards: €1,080.00" />
      <pn-text-field label="E-mail" type="email" value="name@" hint="Not shown" error="Enter a complete address." />
      <pn-text-field label="Reference" value="2026-0042" readonly />
      <pn-text-field label="Locked" value="Closed account" disabled />
    </div>`,
  }),
};
