import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnStepper } from './stepper.component';

const meta: Meta<PnStepper> = {
  title: 'Components/Stepper',
  component: PnStepper,
  parameters: {
    docs: {
      description: {
        component:
          'Counter for small, exact quantities up to about 20: `<pn-stepper label="Tickets" [(value)]="n" [max]="8" />` or with a form control. The key at the edge of the range is disabled. `format` sets the display, otherwise the number follows the language.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnStepper>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the states. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: { label: 'Tickets', value: 2, min: 0, max: 8, step: 1, disabled: false },
};

/** Inside the range, at both edges, decimal steps in the number format of the language, with `format`, and disabled. */
export const Overview: Story = {
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  render: () => ({
    props: {
      kilos: (v: number) => `${v} kg`,
      locked: new FormControl({ value: 3, disabled: true }),
    },
    styles: [
      `.ov { display: grid; gap: var(--space-4); max-width: 420px; color: var(--ink); }
       .ov-row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }`,
    ],
    template: `<div class="ov">
      <div class="ov-row"><span>Tickets</span><pn-stepper label="Tickets" [value]="2" /></div>
      <div class="ov-row"><span>At the minimum</span><pn-stepper label="At the minimum" [min]="1" /></div>
      <div class="ov-row"><span>At the maximum</span><pn-stepper label="At the maximum" [value]="8" [max]="8" /></div>
      <div class="ov-row"><span>Half steps</span><pn-stepper label="Half steps" [value]="1.5" [step]="0.5" /></div>
      <div class="ov-row"><span>With unit</span><pn-stepper label="With unit" [value]="5" [format]="kilos" /></div>
      <div class="ov-row"><span>Disabled</span><pn-stepper label="Disabled" [value]="3" disabled /></div>
      <div class="ov-row"><span>Locked form control</span><pn-stepper label="Locked form control" [formControl]="locked" /></div>
    </div>`,
  }),
};
