import type { Meta, StoryObj } from '@storybook/angular';
import { PnTimeline, type PnTimelineItem } from './timeline.component';

const ORDER: PnTimelineItem[] = [
  { title: 'Ordered', time: '12 March, 14:05', state: 'done' },
  { title: 'Paid', time: '12 March, 14:06', text: 'By card.', state: 'done' },
  {
    title: 'On its way',
    time: '13 March, 08:30',
    text: 'The parcel arrives tomorrow between 10:00 and 12:00.',
    state: 'current',
  },
  { title: 'Delivered' },
];

const meta: Meta<PnTimeline> = {
  title: 'Components/Timeline',
  component: PnTimeline,
  parameters: {
    docs: {
      description: {
        component:
          'History of events or steps in their order: `<pn-timeline [items]="steps" label="Order status" />`. States `done`, `current` (at most one) and `upcoming` (default) differ by shape and weight, not only by colour. Display only.',
      },
    },
  },
};
export default meta;

/** An order with all three states, and a pure history with icons. */
export const Overview: StoryObj<PnTimeline> = {
  render: () => ({
    props: {
      order: ORDER,
      history: [
        { title: 'Account created', time: '2 January 2026', icon: 'user', state: 'done' },
        { title: 'First booking', time: '3 January 2026', icon: 'plus', state: 'done' },
        { title: 'Export', time: '31 January 2026', icon: 'download', state: 'done' },
      ],
    },
    styles: [
      `.ov { display: grid; gap: var(--space-5); max-width: 420px; color: var(--ink); }
       .ov-label { color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <span class="ov-label t-caption">done · current · upcoming</span>
      <pn-timeline [items]="order" label="Order status" />
      <span class="ov-label t-caption">history with icons</span>
      <pn-timeline [items]="history" label="Account history" />
    </div>`,
  }),
};
