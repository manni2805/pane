import type { Meta, StoryObj } from '@storybook/angular';
import { PnSegmented, type PnSegmentedOption } from './segmented.component';

const PERIOD: PnSegmentedOption[] = [
  { value: 'month', label: 'Month' },
  { value: 'quarter', label: 'Quarter' },
  { value: 'year', label: 'Year' },
];

const meta: Meta<PnSegmented> = {
  title: 'Components/Segmented',
  component: PnSegmented,
  parameters: {
    docs: {
      description: {
        component:
          'Switch between 2–5 equal views of the same data: `<pn-segmented [options]="o" [(value)]="v" label="…" />` or with a form control. Behaves like a radio group: arrow keys change the selection, Tab moves out. Selected: `ink`, semibold; the `accent-tint` glass thumb is the second stage and not implemented yet. Not for navigation – use the TabBar.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnSegmented>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the states. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: { options: PERIOD, value: 'month', label: 'Period' },
};

/**
 * Two, three and five options and nothing selected yet. A disabled example is missing on purpose:
 * components.css has no disabled style for the Segmented yet, so it would look enabled.
 */
export const Overview: Story = {
  render: () => ({
    props: {
      two: [
        { value: 'list', label: 'List' },
        { value: 'chart', label: 'Chart' },
      ],
      period: PERIOD,
      five: [
        { value: '1w', label: '1W' },
        { value: '1m', label: '1M' },
        { value: '3m', label: '3M' },
        { value: '1y', label: '1Y' },
        { value: 'all', label: 'All' },
      ],
    },
    styles: [
      `.ov { display: grid; gap: var(--space-5); max-width: 420px; color: var(--ink); }
       .ov-item { display: grid; gap: var(--space-2); }
       .ov-label { color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <div class="ov-item">
        <span class="ov-label t-caption">2 options</span>
        <pn-segmented [options]="two" value="list" label="View" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">3 options</span>
        <pn-segmented [options]="period" value="quarter" label="Period" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">5 options</span>
        <pn-segmented [options]="five" value="1y" label="Range" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">nothing selected yet</span>
        <pn-segmented [options]="period" label="Period without selection" />
      </div>
    </div>`,
  }),
};
