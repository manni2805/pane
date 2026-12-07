import type { Meta, StoryObj } from '@storybook/angular';
import { PnSplitView } from './split-view.component';

const meta: Meta<PnSplitView> = {
  title: 'Components/SplitView',
  component: PnSplitView,
  parameters: {
    docs: {
      description: {
        component:
          'List and detail side by side from 840px (list 320–400px), one at a time below: `show` says which one. A tap on a row sets `show="detail"`, Back in the NavBar sets `show="list"`. Mark the chosen entry in the list; if nothing is chosen, an EmptyState sits in the detail.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnSplitView>;

/** The same view with `show="list"` and `show="detail"`: equal on desktop, one part each on phones. */
export const Overview: Story = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-6); color: var(--ink); }
       .ov-label { color: var(--ink-muted); margin-bottom: var(--space-2); }
       .ov-box { margin: 0; padding: var(--space-4); border-radius: var(--radius-md); background: var(--surface); box-shadow: var(--shadow-card); }
       .ov-box > p { margin: 0; padding: var(--space-2) 0; }`,
    ],
    template: `<div class="ov">
      @for (show of ['list', 'detail']; track show) {
        <div>
          <div class="ov-label t-caption">show="{{ show }}" – below 840px only the {{ show }}</div>
          <pn-split-view [show]="show">
            <div pnList class="ov-box"><p>Dentist</p><p><strong>Tax adviser</strong></p><p>Garage</p></div>
            <div pnDetail class="ov-box"><p><strong>Tax adviser</strong></p><p>Bring the documents of last year.</p></div>
          </pn-split-view>
        </div>
      }
    </div>`,
  }),
};
