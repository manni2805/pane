import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnStat } from '../stat/stat.component';
import { PnStatGroup } from './stat-group.component';

const meta: Meta<PnStatGroup> = {
  title: 'Components/StatGroup',
  component: PnStatGroup,
  decorators: [moduleMetadata({ imports: [PnStat] })],
  parameters: {
    docs: {
      description: {
        component:
          'Row of two to four `<pn-stat>`, the most important number first. Tiles grow with their value and move to the next line when space is short; values never wrap. `min` is the minimum tile width in px (default 200).',
      },
    },
  },
};
export default meta;

/** Default width and `min="150"`, which puts two tiles side by side on a phone. */
export const Overview: StoryObj<PnStatGroup> = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-5); color: var(--ink); }
       .ov-item { display: grid; gap: var(--space-2); min-width: 0; }
       .ov-label { color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <div class="ov-item">
        <span class="ov-label t-caption">default</span>
        <pn-stat-group>
          <pn-stat label="Balance" hint="all accounts"><span pnValue>€12,200.67</span></pn-stat>
          <pn-stat label="Income" hint="November"><span pnValue>+ €2,710.00</span></pn-stat>
          <pn-stat label="Expenses" hint="than October" deltaTone="success">
            <span pnValue>€1,284.50</span>
            <span pnDelta>12% less</span>
          </pn-stat>
        </pn-stat-group>
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">min 150</span>
        <pn-stat-group min="150">
          <pn-stat label="Steps"><span pnValue>8,412</span></pn-stat>
          <pn-stat label="Distance"><span pnValue>4.2 km</span></pn-stat>
          <pn-stat label="Active"><span pnValue>48 min</span></pn-stat>
          <pn-stat label="Sleep"><span pnValue>7 h 20</span></pn-stat>
        </pn-stat-group>
      </div>
    </div>`,
  }),
};
