import { type Meta, type StoryObj } from '@storybook/angular';
import { PnTextField } from './text-field.component';

const meta: Meta<PnTextField> = {
  title: 'Components/TextField',
  component: PnTextField,
  parameters: {
    docs: {
      description: {
        component:
          'Single-line field with a visible label: `<pn-text-field label="Name" [(value)]="name" />` or with a form control. The placeholder is only an example. An error replaces the hint and says what to do. `prefix` and `suffix` put a short text such as the currency sign into the field. `describedBy` adds ids of elements of the app to the description. Sits on `bg` or `surface`, not on glass.',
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

/**
 * Prefix and suffix: the currency sign sits in the amount field instead of an icon – before the amount in English
 * (“€12.50”), after it in German (“12,50 €”). A screen reader hears it once, as the start of the description.
 */
export const PrefixAndSuffix: StoryObj<PnTextField> = {
  render: () => ({
    styles: [`.ov { display: grid; gap: var(--space-4); max-width: 420px; color: var(--ink); }`],
    template: `<div class="ov">
      <pn-text-field label="Amount (English)" prefix="€" value="12.50" inputmode="decimal" />
      <pn-text-field label="Amount (German)" suffix="€" value="12,50" inputmode="decimal" hint="Balance afterwards: 1.080,00 €" />
      <pn-text-field label="Interest rate in %" suffix="%" value="2.5" inputmode="decimal" />
      <pn-text-field label="Target" prefix="€" placeholder="0.00" inputmode="decimal" error="Enter an amount." />
      <pn-text-field label="Locked amount" suffix="€" value="12,50" disabled />
    </div>`,
  }),
};

/**
 * Further descriptions (3.19.0): the password field is also described by the checklist of rules below it. The
 * screen reader hears the hint first, then the rules.
 */
export const DescribedBy: StoryObj<PnTextField> = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-2); max-width: 420px; color: var(--ink); }
       .ov-rules { margin: 0; padding-left: var(--space-5); color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <pn-text-field label="New password" type="password" value="example" hint="Not the password of your e-mail" describedBy="story-rules" />
      <ul id="story-rules" class="ov-rules t-footnote">
        <li>At least 12 characters (not met)</li>
        <li>Not one of the most common passwords (met)</li>
      </ul>
    </div>`,
  }),
};
