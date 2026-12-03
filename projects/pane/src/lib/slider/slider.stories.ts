import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnSlider } from './slider.component';

const meta: Meta<PnSlider> = {
  title: 'Components/Slider',
  component: PnSlider,
  parameters: {
    docs: {
      description: {
        component:
          'A value in a range where the feel matters more than the exact number: `<pn-slider label="Volume" [(value)]="v" valueText="70 percent" />` or with a form control. Full width of the content; show the current value with its unit next to it or above it.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnSlider>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the states. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: { label: 'Volume', value: 70, min: 0, max: 100, valueText: '70 percent', disabled: false },
};

/** Both ends, in between, an own range with steps, disabled, and a disabled form control. */
export const Overview: Story = {
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  render: () => ({
    props: { locked: new FormControl({ value: 60, disabled: true }) },
    styles: [
      `.ov { display: grid; gap: var(--space-4); max-width: 420px; color: var(--ink); }
       .ov-head { display: flex; justify-content: space-between; gap: var(--space-3); }`,
    ],
    template: `<div class="ov">
      <div>
        <div class="ov-head"><span>Volume</span><span>70 %</span></div>
        <pn-slider label="Volume" [value]="70" valueText="70 percent" />
      </div>
      <div>
        <div class="ov-head"><span>Brightness</span><span>0 %</span></div>
        <pn-slider label="Brightness" valueText="0 percent" />
      </div>
      <div>
        <div class="ov-head"><span>Contrast</span><span>100 %</span></div>
        <pn-slider label="Contrast" [value]="100" valueText="100 percent" />
      </div>
      <div>
        <div class="ov-head"><span>Radius</span><span>10 km</span></div>
        <pn-slider label="Radius" [value]="10" [min]="5" [max]="25" [step]="5" valueText="10 kilometres" />
      </div>
      <div>
        <div class="ov-head"><span>Disabled</span><span>40 %</span></div>
        <pn-slider label="Disabled" [value]="40" valueText="40 percent" disabled />
      </div>
      <div>
        <div class="ov-head"><span>Locked form control</span><span>60 %</span></div>
        <pn-slider label="Locked form control" [formControl]="locked" valueText="60 percent" />
      </div>
    </div>`,
  }),
};
