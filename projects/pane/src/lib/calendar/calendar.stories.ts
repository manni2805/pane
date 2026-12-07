import type { Meta, StoryObj } from '@storybook/angular';
import { PnCalendar } from './calendar.component';

const meta: Meta<PnCalendar> = {
  title: 'Components/Calendar',
  component: PnCalendar,
  parameters: {
    docs: {
      description: {
        component:
          'Month grid for picking a day or a period: `<pn-calendar [(value)]="day" />` (`YYYY-MM-DD`) or `<pn-calendar mode="range" [(value)]="stay" />` (`{ from, to }`). `min`, `max` and `isDisabled` lock days, `marked` puts a dot under days with an entry. The week starts on Monday; names follow the language.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnCalendar>;

/** Shows the current month with today’s ring, so it is not part of the screenshot suite. */
export const Playground: Story = { tags: ['skip-visual'], args: { mode: 'single' } };

/** A picked day with marked days, a range over two weeks, and locked days. The fixed months are in the past. */
export const Overview: Story = {
  render: () => ({
    props: {
      range: { from: '2025-05-15', to: '2025-05-27' },
      weekend: (day: string) => [0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay()),
    },
    styles: [
      `.ov { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); max-width: 358px; color: var(--ink); }
       .ov-label { color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <span class="ov-label t-caption">a day, with marked days</span>
      <pn-calendar value="2025-03-12" [marked]="['2025-03-05', '2025-03-12', '2025-03-21']" label="Appointment" />
      <span class="ov-label t-caption">a period</span>
      <pn-calendar mode="range" [value]="range" label="Holiday" />
      <span class="ov-label t-caption">min, max and locked weekends</span>
      <pn-calendar month="2025-04" min="2025-04-07" max="2025-04-25" [isDisabled]="weekend" label="Delivery" />
    </div>`,
  }),
};
