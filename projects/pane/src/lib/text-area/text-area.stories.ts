import { type Meta, type StoryObj } from '@storybook/angular';
import { PnTextArea } from './text-area.component';

const meta: Meta<PnTextArea> = {
  title: 'Components/TextArea',
  component: PnTextArea,
  parameters: {
    docs: {
      description: {
        component:
          'Multi-line field: `<pn-text-area label="Note" [(value)]="note" />` or with a form control. Starts with three lines and can be dragged taller; more through `rows`. A character limit goes into the hint.',
      },
    },
  },
};
export default meta;

/** Empty, limit in the hint, more rows, error and disabled. */
export const Overview: StoryObj<PnTextArea> = {
  render: () => ({
    styles: [`.ov { display: grid; gap: var(--space-4); max-width: 420px; color: var(--ink); }`],
    template: `<div class="ov">
      <pn-text-area label="Note" placeholder="e.g. paid in cash" />
      <pn-text-area label="Message" value="Thanks for the tickets." maxlength="280" hint="At most 280 characters." />
      <pn-text-area label="Description" rows="5" value="Several lines of text need more room, so this field starts with five." />
      <pn-text-area label="Reason" error="Give a reason." />
      <pn-text-area label="Locked note" value="Closed." disabled />
    </div>`,
  }),
};
