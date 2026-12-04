import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnBadge } from '../badge/badge.component';
import { PnProgressBar } from './progress-bar.component';

const meta: Meta<PnProgressBar> = {
  title: 'Components/ProgressBar',
  component: PnProgressBar,
  decorators: [moduleMetadata({ imports: [PnBadge] })],
  parameters: {
    docs: {
      description: {
        component:
          'Progress with a known share: `<pn-progress-bar label="Upload" [value]="3" [max]="5" />`. The share also appears as text next to it. An exceeded budget shows a `Badge`, not another bar colour. Without `value` the bar is indeterminate; with reduced motion it pulses (toolbar: Motion).',
      },
    },
  },
};
export default meta;

/** Interactive: value and maximum. Not part of the screenshot suite – Overview shows the states. */
export const Playground: StoryObj<PnProgressBar> = {
  tags: ['skip-visual'],
  args: { label: 'Progress', value: 3, max: 5 },
};

/** Empty, partial, full, exceeded and indeterminate. */
export const Overview: StoryObj<PnProgressBar> = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-5); color: var(--ink); }
       .ov-item { display: grid; gap: var(--space-2); }
       .ov-text { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }`,
    ],
    template: `<div class="ov">
      <div class="ov-item">
        <div class="ov-text t-callout"><span>Not started</span><span>0%</span></div>
        <pn-progress-bar label="Not started" [value]="0" />
      </div>
      <div class="ov-item">
        <div class="ov-text t-callout"><span>Setup</span><span>3 of 5</span></div>
        <pn-progress-bar label="Setup" value="3" max="5" />
      </div>
      <div class="ov-item">
        <div class="ov-text t-callout"><span>Storage</span><span>64%</span></div>
        <pn-progress-bar label="Storage" [value]="0.64" />
      </div>
      <div class="ov-item">
        <div class="ov-text t-callout"><span>Import</span><span>100%</span></div>
        <pn-progress-bar label="Import" [value]="1" />
      </div>
      <div class="ov-item">
        <div class="ov-text t-callout">
          <span>Groceries budget</span><pn-badge tone="danger">Exceeded</pn-badge>
        </div>
        <pn-progress-bar label="Groceries budget" [value]="460" [max]="400" />
      </div>
      <div class="ov-item">
        <div class="ov-text t-callout"><span>Upload is being prepared</span></div>
        <pn-progress-bar label="Upload is being prepared" />
      </div>
    </div>`,
  }),
};
