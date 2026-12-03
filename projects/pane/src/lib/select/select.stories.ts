import { type Meta, type StoryObj } from '@storybook/angular';
import { PnSelect } from './select.component';

const COUNTRIES = [
  { value: 'at', label: 'Austria' },
  { value: 'fr', label: 'France' },
  { value: 'de', label: 'Germany' },
  { value: 'it', label: 'Italy' },
  { value: 'ch', label: 'Switzerland', disabled: true },
];

const meta: Meta<PnSelect> = {
  title: 'Components/Select',
  component: PnSelect,
  parameters: {
    docs: {
      description: {
        component:
          'One option out of a longer list, with the picker of the device: `<pn-select label="Country" [options]="o" [(value)]="country" />` or with a form control. The placeholder says what is chosen and is not an option itself.',
      },
    },
  },
};
export default meta;

/** Placeholder, chosen, hint with icon, error, long text and disabled. */
export const Overview: StoryObj<PnSelect> = {
  render: () => ({
    props: { countries: COUNTRIES },
    styles: [
      `.ov { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); max-width: 420px; color: var(--ink); }`,
    ],
    template: `<div class="ov">
      <pn-select label="Country" placeholder="Choose country" [options]="countries" />
      <pn-select label="Residence" value="de" [options]="countries" />
      <pn-select label="Account country" value="fr" icon="wallet" hint="Decides the tax form." [options]="countries" />
      <pn-select label="Destination" placeholder="Choose destination" error="Choose a destination." [options]="countries" />
      <pn-select
        label="Long option"
        value="long"
        [options]="[{ value: 'long', label: 'A very long option that does not fit into the width of the field' }]"
      />
      <pn-select label="Locked country" value="it" disabled [options]="countries" />
    </div>`,
  }),
};
