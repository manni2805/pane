import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnButton } from '../button/button.component';
import { PnCard } from '../card/card.component';
import { PnEmptyState } from './empty-state.component';

const meta: Meta<PnEmptyState> = {
  title: 'Components/EmptyState',
  component: PnEmptyState,
  decorators: [moduleMetadata({ imports: [PnButton, PnCard] })],
  parameters: {
    docs: {
      description: {
        component:
          'Empty state with the next sensible step: the title says what is missing, the content how that changes, and `pnAction` holds one button, usually `tinted`. Sits on `bg` or in a card, never on glass.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnEmptyState>;

/** On bg with everything, in a card after a failed load, and only a title. */
export const Overview: Story = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-5); max-width: 420px; color: var(--ink); }
       .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
       .ov-label { width: 100%; color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <pn-empty-state icon="calendar" title="No appointments yet">
        Appointments you book appear here.
        <button pnButton pnAction variant="tinted">Book appointment</button>
      </pn-empty-state>
      <pn-card>
        <pn-empty-state icon="wifi-off" title="Accounts not loaded">
          Check your connection.
          <button pnButton pnAction variant="tinted">Try again</button>
        </pn-empty-state>
      </pn-card>
      <pn-empty-state title="No results" />
    </div>`,
  }),
};
