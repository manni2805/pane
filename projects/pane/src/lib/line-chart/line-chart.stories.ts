import type { Meta, StoryObj } from '@storybook/angular';
import { PnLineChart, type PnLineChartSeries } from './line-chart.component';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ONE: PnLineChartSeries[] = [
  {
    name: 'Balance',
    values: [820, 940, 900, 1180, 1320, 1290, 1500, 1740, 1690, 1880, 2050, 2240],
  },
];
const TWO: PnLineChartSeries[] = [
  {
    name: 'Income',
    values: [2100, 2100, 2350, 2100, 2100, 2600, 2100, 2100, 2200, 2200, 2200, 2900],
  },
  {
    name: 'Spending',
    values: [1900, 1750, 2050, 1980, 1600, 2300, 2500, 1700, 1800, 1950, 1870, 2400],
  },
];
const GAPS: PnLineChartSeries[] = [
  { name: 'Result', values: [-120, 40, 90, null, 60, null, -80, -30, 70, 130, null, null] },
];

const meta: Meta<PnLineChart> = {
  title: 'Components/LineChart',
  component: PnLineChart,
  parameters: {
    docs: {
      description: {
        component:
          'A trend over time: `<pn-line-chart [categories]="months" [series]="s" label="Balance per month" />`. One to six series on one axis; `null` interrupts the line; `area` only for a single series that starts at zero. Pointing, tapping or the arrow keys show all values of a point in time; screen readers get them as a table.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnLineChart>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the states. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: {
    categories: MONTHS,
    series: ONE,
    label: 'Balance per month',
    height: 220,
    area: false,
    surface: 'bg',
  },
};

/** One series, area, two series with legend and open readout, missing and negative values, no data. */
export const Overview: Story = {
  render: () => ({
    props: { months: MONTHS, one: ONE, two: TWO, gaps: GAPS },
    styles: [
      `.ov { display: grid; gap: var(--space-8); max-width: 480px; color: var(--ink); }
       .ov-item { display: grid; gap: var(--space-3); min-width: 0; }
       .ov-label { color: var(--ink-muted); }
       .ov-surface { padding: var(--space-4); border-radius: var(--radius-md); background: var(--surface); }`,
    ],
    template: `<div class="ov">
      <div class="ov-item ov-surface"><span class="ov-label t-caption">one series, on surface</span>
        <pn-line-chart [categories]="months" [series]="one" label="Balance per month" /></div>
      <div class="ov-item"><span class="ov-label t-caption">area, 160 px high, on bg</span>
        <pn-line-chart [categories]="months" [series]="one" area height="160" surface="bg" label="Savings per month" /></div>
      <div class="ov-item"><span class="ov-label t-caption">two series, readout open</span>
        <pn-line-chart class="ov-open" [categories]="months" [series]="two" surface="bg" label="Income and spending" /></div>
      <div class="ov-item"><span class="ov-label t-caption">missing and negative values</span>
        <pn-line-chart [categories]="months" [series]="gaps" surface="bg" label="Result per month" /></div>
      <div class="ov-item"><span class="ov-label t-caption">no data</span>
        <pn-line-chart [categories]="[]" [series]="[]" height="80" surface="bg" label="Nothing recorded" /></div>
    </div>`,
  }),
  play: ({ canvasElement }) => {
    const plot = canvasElement.querySelector('.ov-open .pn-chart-plot');
    for (const key of ['Home', 'ArrowRight', 'ArrowRight']) {
      plot?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    }
  },
};
