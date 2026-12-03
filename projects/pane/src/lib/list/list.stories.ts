import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnListRow } from '../list-row/list-row.component';
import { PnList } from './list.component';

const meta: Meta<PnList> = {
  title: 'Components/List',
  component: PnList,
  decorators: [moduleMetadata({ imports: [PnListRow] })],
  parameters: {
    docs: {
      description: {
        component:
          'Opaque group of `pn-list-row` with an optional header (short, sentence case) and footer (an explanatory sentence). Rich content goes into the slots `pnHeader` and `pnFooter`. Groups have a gap of `space-6`.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnList>;

/** Without texts, with header and footer, and with the slots. */
export const Overview: Story = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-5); max-width: 420px; color: var(--ink); }
       .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
       .ov-label { width: 100%; color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <pn-list>
        <pn-list-row title="Account" chevron />
        <pn-list-row title="Privacy" chevron />
      </pn-list>
      <pn-list header="Notifications" footer="You can change this at any time.">
        <pn-list-row title="Due payments"><span pnValue>On</span></pn-list-row>
        <pn-list-row title="Monthly report"><span pnValue>Off</span></pn-list-row>
      </pn-list>
      <pn-list>
        <span pnHeader>Accounts · <b>2</b></span>
        <pn-list-row title="Current account" icon="wallet" />
        <pn-list-row title="Savings account" icon="banknote" />
        <span pnFooter>Balances are updated <b>every morning</b>.</span>
      </pn-list>
    </div>`,
  }),
};
