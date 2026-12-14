import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnButton } from '../button/button.component';
import { PnListRow } from '../list-row/list-row.component';
import { PnList } from '../list/list.component';
import { PnSectionHeader } from './section-header.component';

const meta: Meta<PnSectionHeader> = {
  title: 'Components/SectionHeader',
  component: PnSectionHeader,
  decorators: [moduleMetadata({ imports: [PnButton, PnList, PnListRow] })],
  parameters: {
    docs: {
      description: {
        component:
          'Header of a section: `<pn-section-header title="Savings goals" showAll="savings goals" (showAllClick)="open()" />`. The title is a heading of `level` 2–6 (level 2 in `title-2`, deeper levels in `title-3`). At most one action: the built-in “Show all” (`plain sm`, screen-reader label “Show all {what}”) or an action of its own in the `pnAction` slot, e.g. a `tinted sm` button.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnSectionHeader>;

/** “Show all”, an action of its own, a level-3 section, a long title, and a section over its list. */
export const Overview: Story = {
  render: () => ({
    styles: [
      `.ov { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-6); max-width: 420px; color: var(--ink); }`,
    ],
    template: `<div class="ov">
      <pn-section-header title="Goals coming due" showAll="savings goals" />
      <pn-section-header title="Savings rates">
        <button pnButton pnAction variant="tinted" size="sm">Add savings rate</button>
      </pn-section-header>
      <pn-section-header title="Ended rates" level="3" />
      <pn-section-header
        title="A section title that is far too long for one line on a phone"
        showAll="entries of this section"
      />
      <section>
        <pn-section-header title="Accounts" showAll="accounts" />
        <pn-list>
          <pn-list-row title="Current account" subtitle="Example bank" chevron />
          <pn-list-row title="Savings account" subtitle="Example bank" chevron />
        </pn-list>
      </section>
    </div>`,
  }),
};
