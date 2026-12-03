import { type Meta, type StoryObj } from '@storybook/angular';
import { PnCard } from './card.component';

const meta: Meta<PnCard> = {
  title: 'Components/Card',
  component: PnCard,
  parameters: {
    docs: {
      description: {
        component:
          'Opaque content card on `surface`: `<pn-card>…</pn-card>`. Cards carry content; a card is never glass. Key figures use the `numeral` style.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnCard>;

/** A card with text and one with a key figure. */
export const Overview: Story = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-5); max-width: 420px; color: var(--ink); }
       .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
       .ov-label { width: 100%; color: var(--ink-muted); }
       .ov-flat { margin: 0; }`,
    ],
    template: `<div class="ov">
      <pn-card>
        <h3 class="ov-flat t-headline">Savings plan</h3>
        <p class="ov-flat t-body">The next rate is due at the end of the month.</p>
      </pn-card>
      <pn-card>
        <p class="ov-flat ov-label t-caption">Balance</p>
        <p class="ov-flat t-numeral">1,240</p>
      </pn-card>
    </div>`,
  }),
};
