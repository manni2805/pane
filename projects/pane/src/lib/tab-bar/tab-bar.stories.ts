import type { Meta, StoryObj } from '@storybook/angular';
import { PnTabBar, type PnTabItem } from './tab-bar.component';

const ITEMS: PnTabItem[] = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'bookings', label: 'Bookings', icon: 'calendar' },
  { value: 'inbox', label: 'Inbox', icon: 'mail', badge: 3 },
  { value: 'profile', label: 'Profile', icon: 'user' },
];

const meta: Meta<PnTabBar> = {
  title: 'Components/TabBar',
  component: PnTabBar,
  parameters: {
    docs: {
      description: {
        component:
          'Floating glass capsule for the main navigation with 3–5 destinations: `<pn-tab-bar [items]="items" [(value)]="page" />`. The app positions it at the bottom, `space-4` from the edge. Tap a tab, or slide along the bar and navigate on release. Counters are numbers on the icon, read as “3 new” or by `badgeLabel`. From 840px the Sidebar takes over.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnTabBar>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the states. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: { items: ITEMS, value: 'home' },
  argTypes: { material: { control: 'inline-radio', options: ['regular', 'thin', 'thick'] } },
};

/** Three, four and five destinations, counters, thick glass. `data-reduce-motion`: the counters do not pop in. */
export const Overview: Story = {
  render: () => ({
    props: {
      four: ITEMS,
      three: ITEMS.slice(0, 3),
      five: [
        ...ITEMS.slice(0, 2),
        { value: 'wallet', label: 'Accounts', icon: 'wallet', badge: 12 },
        { value: 'plan', label: 'Freistellung', icon: 'banknote' },
        { value: 'more', label: 'More', icon: 'menu' },
      ],
    },
    styles: [
      `.ov { display: grid; gap: var(--space-5); max-width: 400px; color: var(--ink); }
       .ov-item { display: grid; gap: var(--space-2); min-width: 0; }
       .ov-label { color: var(--ink-muted); }`,
    ],
    template: `<div class="ov" data-reduce-motion>
      <div class="ov-item">
        <span class="ov-label t-caption">4 destinations, counter</span>
        <pn-tab-bar [items]="four" value="home" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">3 destinations, the one with the counter is active</span>
        <pn-tab-bar [items]="three" value="inbox" label="Three destinations" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">5 destinations, thick, 9+ and a long German label</span>
        <pn-tab-bar [items]="five" value="plan" material="thick" label="Five destinations" />
      </div>
    </div>`,
  }),
};
