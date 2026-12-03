import type { Meta, StoryObj } from '@storybook/angular';
import { PnBarChart, type PnBarChartSeries } from './bar-chart.component';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const ONE: PnBarChartSeries[] = [{ name: 'Spending', values: [1240, 980, 1410, 1100, 1650, 1320] }];
const STACK: PnBarChartSeries[] = [
  { name: 'Rent', values: [800, 800, 800, 850, 850, 850] },
  { name: 'Groceries', values: [310, 290, 350, 0, 380, 330] },
  { name: 'Transport', values: [130, 90, 160, 110, 220, 140] },
];

const meta: Meta<PnBarChart> = {
  title: 'Components/BarChart',
  component: PnBarChart,
  parameters: {
    docs: {
      description: {
        component:
          'Compares quantities: `<pn-bar-chart [categories]="c" [series]="s" label="Spending per month" />`. Several series are stacked in the fixed colour order; `horizontal` is a ranking with one series, `highlight` emphasises one category. Pointing, tapping or the arrow keys show the values; screen readers get them as a table.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnBarChart>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the states. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: {
    categories: MONTHS,
    series: STACK,
    label: 'Spending per month',
    height: 220,
    horizontal: false,
    surface: 'bg',
  },
};

/** One series, highlight, stacked with legend and open readout, ranking, and no data. */
export const Overview: Story = {
  render: () => ({
    // Storybook also sets these on the chart itself, so no name may equal one of its members
    props: {
      months: MONTHS,
      one: ONE,
      stack: STACK,
      places: ['Supermarket around the corner', 'Online shop', 'Bakery', 'Pharmacy'],
      byPlace: [{ name: 'Spending', values: [412.5, 230, 64.8, 0] }],
    },
    styles: [
      `.ov { display: grid; gap: var(--space-8); max-width: 480px; color: var(--ink); }
       .ov-item { display: grid; gap: var(--space-3); min-width: 0; }
       .ov-label { color: var(--ink-muted); }
       .ov-surface { padding: var(--space-4); border-radius: var(--radius-md); background: var(--surface); }`,
    ],
    template: `<div class="ov">
      <div class="ov-item ov-surface"><span class="ov-label t-caption">one series, on surface</span>
        <pn-bar-chart [categories]="months" [series]="one" label="Spending per month" /></div>
      <div class="ov-item"><span class="ov-label t-caption">highlight, 160 px high, on bg</span>
        <pn-bar-chart [categories]="months" [series]="one" [highlight]="4" height="160" surface="bg" label="May against the other months" /></div>
      <div class="ov-item"><span class="ov-label t-caption">stacked, readout open</span>
        <pn-bar-chart class="ov-open" [categories]="months" [series]="stack" surface="bg" label="Spending by category" /></div>
      <div class="ov-item"><span class="ov-label t-caption">horizontal</span>
        <pn-bar-chart [categories]="places" [series]="byPlace" horizontal surface="bg" label="Spending by place" /></div>
      <div class="ov-item"><span class="ov-label t-caption">no data</span>
        <pn-bar-chart [categories]="[]" [series]="[]" height="80" surface="bg" label="Nothing recorded" /></div>
    </div>`,
  }),
  play: ({ canvasElement }) => {
    canvasElement
      .querySelector('.ov-open .pn-chart-plot')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
  },
};
