import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnIconButton } from '../icon-button/icon-button.component';
import { PnIconGroup } from '../icon-group/icon-group.component';
import { PnNavBar } from './nav-bar.component';

const meta: Meta<PnNavBar> = {
  title: 'Components/NavBar',
  component: PnNavBar,
  decorators: [moduleMetadata({ imports: [PnIconButton, PnIconGroup] })],
  parameters: {
    docs: {
      description: {
        component:
          'Glass header of a screen. `mode="large"` for tab roots, `mode="inline"` for sub-pages and after scrolling, `floating` for three glass chips without a bar. Parts: `pnLeading` (back), `pnTrailing` (at most two actions as an IconGroup), `pnTitle`/`pnSubtitle` for rich text. From 840px the compact bar is a floating capsule and the large title has no glass surface. A second bar shown at the same time gets `[heading]="false"`.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnNavBar>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the variants. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: { title: 'Bookings', subtitle: '3 open', mode: 'large', floating: false, heading: true },
  argTypes: {
    mode: { control: 'inline-radio', options: ['large', 'inline'] },
    material: { control: 'inline-radio', options: ['regular', 'thin', 'thick'] },
  },
};

/** Large with and without leading part, compact, compact on thick glass, floating chips. */
export const Overview: Story = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-6); color: var(--ink); }
       .ov-item { display: grid; gap: var(--space-2); min-width: 0; }
       .ov-label { color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <div class="ov-item">
        <span class="ov-label t-caption">large – tab root, actions at the height of the title</span>
        <pn-nav-bar title="Bookings" subtitle="3 open this month">
          <pn-icon-group pnTrailing label="Actions of Bookings">
            <button pnIconButton variant="plain" icon="search" label="Search"></button>
            <button pnIconButton variant="plain" icon="bell" label="Notifications" [badge]="3"></button>
          </pn-icon-group>
        </pn-nav-bar>
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">large with back</span>
        <pn-nav-bar title="Archive" [heading]="false">
          <button pnLeading pnIconButton icon="chevron-left" label="Back to bookings"></button>
          <pn-icon-group pnTrailing label="Actions of Archive">
            <button pnIconButton variant="plain" icon="filter" label="Filter"></button>
          </pn-icon-group>
        </pn-nav-bar>
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">inline – sub-page</span>
        <pn-nav-bar mode="inline" title="Appointment" [heading]="false">
          <button pnLeading pnIconButton variant="plain" icon="chevron-left" label="Back to the list"></button>
          <button pnTrailing pnIconButton variant="plain" icon="edit" label="Edit appointment"></button>
        </pn-nav-bar>
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">inline – thick, only a title</span>
        <pn-nav-bar mode="inline" material="thick" title="Photos" [heading]="false" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">floating – long title cut with …</span>
        <pn-nav-bar mode="inline" floating title="Annual settlement of the household account" [heading]="false">
          <button pnLeading pnIconButton icon="chevron-left" label="Back to the account"></button>
          <pn-icon-group pnTrailing label="Actions of the settlement">
            <button pnIconButton variant="plain" icon="share" label="Share"></button>
            <button pnIconButton variant="plain" icon="more" label="More"></button>
          </pn-icon-group>
        </pn-nav-bar>
      </div>
    </div>`,
  }),
};
