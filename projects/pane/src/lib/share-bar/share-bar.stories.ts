import type { Meta, StoryObj } from '@storybook/angular';
import { PnShareBar, type PnShareBarPart } from './share-bar.component';

const SPENDING: PnShareBarPart[] = [
  { label: 'Rent', value: 980 },
  { label: 'Groceries', value: 412.5 },
  { label: 'Transport', value: 129 },
  { label: 'Leisure', value: 86.4 },
];
const MANY: PnShareBarPart[] = [420, 310, 180, 160, 90, 75, 40, 25].map((value, i) => ({
  label: `Category ${i + 1}`,
  value,
}));

const meta: Meta<PnShareBar> = {
  title: 'Components/ShareBar',
  component: PnShareBar,
  parameters: {
    docs: {
      description: {
        component:
          'How a whole splits into a few parts, instead of a pie or donut: `<pn-share-bar [parts]="p" label="Spending in November" />`. With more than six parts the five largest stay and the rest becomes “Other” / “Sonstige”. `muted: true` is for what belongs to no category. Display only: the list is legend and table at once.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnShareBar>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the states. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: { parts: SPENDING, label: 'Spending in November', surface: 'bg' },
};

/** Four parts, a format with a muted part, more than six parts, everything at zero, and no parts. */
export const Overview: Story = {
  render: () => ({
    props: {
      spending: SPENDING,
      many: MANY,
      savings: [
        { label: 'Holiday', value: 1200 },
        { label: 'Emergency fund', value: 2300 },
        { label: 'Unassigned', value: 640, muted: true },
      ],
      zero: [
        { label: 'Work', value: 0 },
        { label: 'Private', value: 0 },
      ],
      hours: (value: number) => `${value} h`,
    },
    styles: [
      `.ov { display: grid; gap: var(--space-8); max-width: 358px; color: var(--ink); }
       .ov-item { display: grid; gap: var(--space-3); }
       .ov-label { color: var(--ink-muted); }
       .ov-surface { padding: var(--space-4); border-radius: var(--radius-md); background: var(--surface); }`,
    ],
    template: `<div class="ov">
      <div class="ov-item ov-surface"><span class="ov-label t-caption">on surface</span>
        <pn-share-bar [parts]="spending" label="Spending in November" /></div>
      <div class="ov-item"><span class="ov-label t-caption">muted part, on bg</span>
        <pn-share-bar [parts]="savings" label="Savings by goal" surface="bg" /></div>
      <div class="ov-item"><span class="ov-label t-caption">more than six parts, own format</span>
        <pn-share-bar [parts]="many" [format]="hours" label="Hours by category" surface="bg" /></div>
      <div class="ov-item"><span class="ov-label t-caption">everything at zero</span>
        <pn-share-bar [parts]="zero" label="Hours this week" surface="bg" /></div>
      <div class="ov-item"><span class="ov-label t-caption">no parts</span>
        <pn-share-bar [parts]="[]" label="Nothing recorded" surface="bg" /></div>
    </div>`,
  }),
};
