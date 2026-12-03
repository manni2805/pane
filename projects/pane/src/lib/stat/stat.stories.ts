import type { Meta, StoryObj } from '@storybook/angular';
import { PnStat } from './stat.component';

const meta: Meta<PnStat> = {
  title: 'Components/Stat',
  component: PnStat,
  parameters: {
    docs: {
      description: {
        component:
          'Key-figure card: `<pn-stat label="Expenses" hint="in November" deltaTone="success"><span pnValue>€1,284.50</span><span pnDelta>12% less</span></pn-stat>`. The value is fully formatted; a plain string is set in `Amount` automatically. `deltaTone` says whether the change is good, not whether it goes up. One number per card.',
      },
    },
  },
};
export default meta;

/** Number only, hint, all tones of the change, and a value with its own markup. */
export const Overview: StoryObj<PnStat> = {
  render: () => ({
    styles: [
      `.ov { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: var(--space-4); color: var(--ink); }`,
    ],
    template: `<div class="ov">
      <pn-stat label="Distance this week"><span pnValue>4.2 km</span></pn-stat>
      <pn-stat label="Accounts" hint="3 banks"><span pnValue>7</span></pn-stat>
      <pn-stat label="Contracts"><span pnValue>12</span><span pnDelta>unchanged</span></pn-stat>
      <pn-stat label="Expenses" hint="than October" deltaTone="success">
        <span pnValue>€1,284.50</span>
        <span pnDelta>12% less</span>
      </pn-stat>
      <pn-stat label="Groceries budget" hint="until 30 November" deltaTone="warning">
        <span pnValue>92%</span>
        <span pnDelta>almost used</span>
      </pn-stat>
      <pn-stat label="Electricity" hint="than last year" deltaTone="danger">
        <span pnValue>310 kWh</span>
        <span pnDelta>18% more</span>
      </pn-stat>
      <pn-stat>
        <strong pnLabel>With slots</strong>
        <span pnValue><span>8</span> of 10</span>
        <span pnHint>goals reached</span>
      </pn-stat>
    </div>`,
  }),
};
