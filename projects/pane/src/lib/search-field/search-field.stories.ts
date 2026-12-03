import { type Meta, type StoryObj } from '@storybook/angular';
import { PnSearchField } from './search-field.component';

const meta: Meta<PnSearchField> = {
  title: 'Components/SearchField',
  component: PnSearchField,
  parameters: {
    docs: {
      description: {
        component:
          'Pill-shaped search field: `<pn-search-field placeholder="Search bookings" [(value)]="query" />` or with a form control. Opaque in content, `glass` when it floats over content or maps. The placeholder says what is searched and names the field; without one it is “Search” / “Suchen”.',
      },
    },
  },
};
export default meta;

/** Built-in text, own placeholder, filled, glass over a background and disabled. */
export const Overview: StoryObj<PnSearchField> = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-4); max-width: 420px; color: var(--ink); }
       .ov-stage { padding: var(--space-5); border-radius: var(--radius-lg); background: linear-gradient(120deg, var(--accent-tint), var(--surface-2)); }`,
    ],
    template: `<div class="ov">
      <pn-search-field />
      <pn-search-field placeholder="Search bookings" />
      <pn-search-field placeholder="Search accounts" value="Household" />
      <div class="ov-stage"><pn-search-field glass placeholder="Search places" /></div>
      <pn-search-field placeholder="Search archive" disabled />
    </div>`,
  }),
};
