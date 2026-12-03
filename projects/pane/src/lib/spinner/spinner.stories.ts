import type { Meta, StoryObj } from '@storybook/angular';
import { PnSpinner } from './spinner.component';

const meta: Meta<PnSpinner> = {
  title: 'Components/Spinner',
  component: PnSpinner,
  parameters: {
    docs: {
      description: {
        component:
          'Loading indicator for waits whose duration or result shape is unknown. Show it only after about one second, one per screen, in `accent` on `bg` or `surface`. Its name is “Lädt” / “Loading” unless `label` is set. With reduced motion it pulses instead of spinning (toolbar: Motion).',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnSpinner>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the states. */
export const Playground: Story = {
  tags: ['skip-visual'],
  // No `label` arg: an empty string would replace the built-in name “Lädt” / “Loading”.
  args: { size: 24 },
  argTypes: { size: { control: { type: 'number', min: 12, max: 64, step: 4 } } },
};

/** Sizes, on `bg` and on `surface`, and with a label of its own. */
export const Overview: Story = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-4); color: var(--ink); }
       .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-4); }
       .ov-label { width: 100%; color: var(--ink-muted); }
       .ov-surface { padding: var(--space-4); background: var(--surface); border-radius: var(--radius-md); }`,
    ],
    template: `<div class="ov">
      <div class="ov-row">
        <span class="ov-label t-caption">16 · 24 · 40</span>
        <pn-spinner size="16" />
        <pn-spinner />
        <pn-spinner size="40" />
      </div>
      <div class="ov-row ov-surface">
        <span class="ov-label t-caption">surface · label</span>
        <pn-spinner label="Accounts loading" />
      </div>
    </div>`,
  }),
};
