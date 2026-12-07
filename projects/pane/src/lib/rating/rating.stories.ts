import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnRating } from './rating.component';

const meta: Meta<PnRating> = {
  title: 'Components/Rating',
  component: PnRating,
  parameters: {
    docs: {
      description: {
        component:
          'Display of an average: `<pn-rating [value]="4.6" showValue [count]="128" />`. Input from 1 to 5: `<pn-rating [(value)]="stars" />`, `(valueChange)` or a form control – it is an input as soon as somebody listens to the value. Numbers and names follow the language.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnRating>;

/** Display with number and count, stars only, another maximum, no rating; input empty, with a pick and disabled. */
export const Overview: Story = {
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  render: () => ({
    props: { none: undefined, picked: 4, locked: new FormControl({ value: 3, disabled: true }) },
    styles: [
      `.ov { display: grid; gap: var(--space-5); justify-items: start; color: var(--ink); }
       .ov-item { display: grid; gap: var(--space-2); justify-items: start; }
       .ov-label { color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <div class="ov-item">
        <span class="ov-label t-caption">display: number and count</span>
        <pn-rating [value]="4.6" showValue [count]="1280" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">display: stars only · of 3 · no rating yet</span>
        <pn-rating [value]="3.5" />
        <pn-rating [value]="2" [max]="3" />
        <pn-rating [value]="0" showValue [count]="0" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">input</span>
        <pn-rating [(value)]="none" label="Your stay" />
        <pn-rating [(value)]="picked" label="Your room" />
        <pn-rating [formControl]="locked" label="Closed rating" />
      </div>
    </div>`,
  }),
};
