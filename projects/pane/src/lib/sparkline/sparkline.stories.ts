import type { Meta, StoryObj } from '@storybook/angular';
import { PnSparkline } from './sparkline.component';

const RISING = [12, 14, 13, 17, 16, 19, 22, 21, 25, 24, 28, 31];
const FALLING = [...RISING].reverse();
const STEADY = Array.from({ length: 12 }, () => 20);

const meta: Meta<PnSparkline> = {
  title: 'Components/Sparkline',
  component: PnSparkline,
  parameters: {
    docs: {
      description: {
        component:
          'A small line that shows the direction next to a number: `<pn-sparkline [data]="d" label="Revenue over the last twelve months, rising" />`. The number carries the value, never the line alone. `area` only for quantities that start at zero, `muted` for numbers that are not supposed to move.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnSparkline>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the states. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: {
    data: RISING,
    label: 'Revenue over the last twelve months, rising',
    width: 96,
    height: 32,
    area: false,
    muted: false,
    surface: 'bg',
  },
};

/** Directions, area, muted, a size of its own, a single value, and on `bg` and `surface`. */
export const Overview: Story = {
  render: () => ({
    props: { rising: RISING, falling: FALLING, steady: STEADY },
    styles: [
      `.ov { display: grid; gap: var(--space-4); max-width: 358px; color: var(--ink); }
       .ov-item { display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); }
       .ov-label { color: var(--ink-muted); }
       .ov-surface { padding: var(--space-4); border-radius: var(--radius-md); background: var(--surface); }`,
    ],
    template: `<div class="ov">
      <div class="ov-item"><span><span class="ov-label">Revenue</span> 31</span>
        <pn-sparkline [data]="rising" label="Revenue, rising" surface="bg" /></div>
      <div class="ov-item"><span><span class="ov-label">Costs</span> 12</span>
        <pn-sparkline [data]="falling" label="Costs, falling" surface="bg" /></div>
      <div class="ov-item"><span><span class="ov-label">Orders, area</span> 31</span>
        <pn-sparkline [data]="rising" label="Orders, rising" area surface="bg" /></div>
      <div class="ov-item"><span><span class="ov-label">Rent, muted</span> 20</span>
        <pn-sparkline [data]="steady" label="Rent, steady" muted surface="bg" /></div>
      <div class="ov-item"><span><span class="ov-label">One value</span> 7</span>
        <pn-sparkline [data]="[7]" label="Only one value so far" surface="bg" /></div>
      <div class="ov-item ov-surface"><span><span class="ov-label">On surface</span> 31</span>
        <pn-sparkline [data]="rising" label="Visitors, rising" area width="140" height="48" /></div>
    </div>`,
  }),
};
