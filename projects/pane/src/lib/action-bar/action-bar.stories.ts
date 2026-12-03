import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnButton } from '../button/button.component';
import { PnActionBar } from './action-bar.component';

const meta: Meta<PnActionBar> = {
  title: 'Components/ActionBar',
  component: PnActionBar,
  decorators: [moduleMetadata({ imports: [PnButton] })],
  parameters: {
    docs: {
      description: {
        component:
          'Glass bar with the one action that completes the screen: `<pn-action-bar title="49 €" subtitle="Total"><button pnButton size="lg">Book</button></pn-action-bar>`. The app pins it to the bottom edge. One primary action, at most a second one next to it (`glass`). Not together with a TabBar.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnActionBar>;

/** Price and action, two actions, only an action. One filled button, as on a real screen. */
export const Overview: Story = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-6); max-width: 600px; color: var(--ink); }
       .ov-item { display: grid; gap: var(--space-2); }
       .ov-label { color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <div class="ov-item">
        <span class="ov-label t-caption">price and action</span>
        <pn-action-bar title="49.00 €" subtitle="Total">
          <button pnButton size="lg">Book</button>
        </pn-action-bar>
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">rich title, thick, secondary action</span>
        <pn-action-bar material="thick">
          <span pnSubtitle>2 nights</span>
          <span pnTitle>180.00 €</span>
          <button pnButton variant="glass" size="lg">Save for later</button>
        </pn-action-bar>
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">only actions</span>
        <pn-action-bar>
          <button pnButton variant="glass" size="lg">Cancel</button>
          <button pnButton variant="tinted" size="lg">Save</button>
        </pn-action-bar>
      </div>
    </div>`,
  }),
};
