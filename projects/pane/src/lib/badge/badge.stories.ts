import type { Meta, StoryObj } from '@storybook/angular';
import { PnBadge } from './badge.component';

const meta: Meta<PnBadge> = {
  title: 'Components/Badge',
  component: PnBadge,
  parameters: {
    docs: {
      description: {
        component:
          'Small status label in list rows and cards: `<pn-badge tone="success">Paid</pn-badge>`. One word, participle or state. The status tones `success`, `warning` and `danger` bring their icon, so colour is never the only signal.',
      },
    },
  },
};
export default meta;

/** All tones on `bg` and on `surface`. */
export const Overview: StoryObj<PnBadge> = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-5); color: var(--ink); }
       .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
       .ov-label { width: 100%; color: var(--ink-muted); }
       .ov-surface { padding: var(--space-4); background: var(--surface); border-radius: var(--radius-md); }`,
    ],
    template: `<div class="ov">
      <div class="ov-row">
        <span class="ov-label t-caption">bg</span>
        <pn-badge>Planned</pn-badge>
        <pn-badge tone="accent">New</pn-badge>
        <pn-badge tone="success">Paid</pn-badge>
        <pn-badge tone="warning">Pending</pn-badge>
        <pn-badge tone="danger">Overdue</pn-badge>
      </div>
      <div class="ov-row ov-surface">
        <span class="ov-label t-caption">surface</span>
        <pn-badge>Planned</pn-badge>
        <pn-badge tone="accent">New</pn-badge>
        <pn-badge tone="success">Paid</pn-badge>
        <pn-badge tone="warning">Pending</pn-badge>
        <pn-badge tone="danger">Overdue</pn-badge>
      </div>
    </div>`,
  }),
};
