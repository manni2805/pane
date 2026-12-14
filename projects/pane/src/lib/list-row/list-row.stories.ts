import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnIcon } from '../icon/icon.component';
import { PnList } from '../list/list.component';
import { PnListRow } from './list-row.component';

const meta: Meta<PnListRow> = {
  title: 'Components/ListRow',
  component: PnListRow,
  decorators: [moduleMetadata({ imports: [PnIcon, PnList] })],
  parameters: {
    docs: {
      description: {
        component:
          'Row in a `pn-list`: `<pn-list-row title="Account" icon="user" chevron (click)="open()" />`. With `chevron` or a `(click)` listener the row is a native button. Slots: `pnTitle`, `pnSubtitle`, `pnValue`, `pnIcon`, `pnTrailing`. `disabled` fades the row and takes away click and focus.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnListRow>;

/** Static rows, navigation, icons, trailing parts, truncation and selection. */
export const Overview: Story = {
  render: () => ({
    styles: [
      `.ov { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); max-width: 420px; color: var(--ink); }
       .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
       .ov-label { width: 100%; color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <pn-list>
        <pn-list-row title="Language"><span pnValue>English</span></pn-list-row>
        <pn-list-row title="Account" subtitle="Name, e-mail, password" chevron />
        <pn-list-row
          title="A title that is far too long for one line in this list, on a phone and on a wide screen alike"
          subtitle="The subtitle wraps and stops after two lines, so that a long explanation like this one never makes the row taller than it needs to be."
        />
      </pn-list>
      <pn-list>
        <pn-list-row title="Notifications" icon="bell" chevron><span pnValue>On</span></pn-list-row>
        <pn-list-row title="Savings" icon="wallet" iconColor="accent" />
        <pn-list-row title="Paid" icon="check-circle" iconColor="success" />
        <pn-list-row title="Due soon" icon="clock" iconColor="warning" />
        <pn-list-row title="Overdue" icon="alert" iconColor="danger" />
      </pn-list>
      <pn-list>
        <pn-list-row title="Weekly" subtitle="Every Monday" selected (click)="(0)">
          <pn-icon pnTrailing name="check" size="20" />
        </pn-list-row>
        <pn-list-row title="Monthly" subtitle="On the first day" (click)="(0)" />
      </pn-list>
    </div>`,
  }),
};

/** Disabled rows (3.19.0), e.g. choices that need a connection while offline: faded, no click, no focus. */
export const Disabled: Story = {
  render: () => ({
    styles: [`.ov { max-width: 420px; color: var(--ink); }`],
    template: `<div class="ov">
      <pn-list header="Households">
        <pn-list-row title="Private" subtitle="Only for you" selected (click)="(0)">
          <pn-icon pnTrailing name="check" size="20" />
        </pn-list-row>
        <pn-list-row title="Shared flat" subtitle="3 members · Manager" disabled (click)="(0)" />
        <pn-list-row title="Family" subtitle="4 members" icon="home" chevron disabled />
      </pn-list>
    </div>`,
  }),
};
