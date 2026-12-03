import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnIcon } from '../icon/icon.component';
import { PnProgressRing } from './progress-ring.component';

const meta: Meta<PnProgressRing> = {
  title: 'Components/ProgressRing',
  component: PnProgressRing,
  decorators: [moduleMetadata({ imports: [PnIcon] })],
  parameters: {
    docs: {
      description: {
        component:
          'Progress ring for a single goal: `<pn-progress-ring label="Savings goal" [value]="0.64">64%</pn-progress-ring>`. The centre shows a short number or an icon. `shape="half"` is the head of a detail page; its value also appears as text below. The ring starts empty and fills when it appears.',
      },
    },
  },
};
export default meta;

/** Interactive: value, size and shape, to see the motion. Not part of the screenshot suite. */
export const Playground: StoryObj<PnProgressRing> = {
  tags: ['skip-visual'],
  args: { label: 'Savings goal', value: 0.64, max: 1, size: 96, strokeWidth: 6, shape: 'full' },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
    shape: { control: 'inline-radio', options: ['full', 'half'] },
  },
};

/** Empty, partial and full, an icon, 96 px with `numeral`, and the half ring. */
export const Overview: StoryObj<PnProgressRing> = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-5); color: var(--ink); }
       .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-4); }
       .ov-label { width: 100%; color: var(--ink-muted); }
       .ov-half { display: grid; justify-items: center; gap: var(--space-2); }
       .ov-half pn-icon { color: var(--accent); }`,
    ],
    template: `<div class="ov">
      <div class="ov-row">
        <span class="ov-label t-caption">empty · partial · full</span>
        <pn-progress-ring label="Reading goal" [value]="0">0%</pn-progress-ring>
        <pn-progress-ring label="Course progress" value="7" max="10">7/10</pn-progress-ring>
        <pn-progress-ring label="Step goal" [value]="1"><pn-icon name="check" /></pn-progress-ring>
      </div>
      <div class="ov-row">
        <span class="ov-label t-caption">96 px · stroke 8 · numeral</span>
        <pn-progress-ring label="Savings goal" [value]="0.64" size="96" strokeWidth="8">
          <span class="t-numeral">64%</span>
        </pn-progress-ring>
      </div>
      <div class="ov-half">
        <pn-progress-ring label="Holiday savings" [value]="0.83" shape="half" size="180" strokeWidth="10">
          <pn-icon name="star" [size]="72" />
        </pn-progress-ring>
        <span class="t-headline">83% saved</span>
      </div>
    </div>`,
  }),
};
