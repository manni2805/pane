import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnSwitch } from './switch.component';

const meta: Meta<PnSwitch> = {
  title: 'Components/Switch',
  component: PnSwitch,
  parameters: {
    docs: {
      description: {
        component:
          'On/off for settings that take effect immediately: `<pn-switch label="…" [(checked)]="on" />` or with a form control. `label` is for screen readers; the title of the `ListRow` next to it shows it. If a setting takes effect only with “Save”, use a Checkbox.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnSwitch>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the states. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: { label: 'Notifications', checked: true, disabled: false },
};

/** Off, on, both disabled, and a disabled form control. */
export const Overview: Story = {
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  render: () => ({
    props: { locked: new FormControl({ value: true, disabled: true }) },
    styles: [
      `.ov { display: grid; gap: var(--space-4); max-width: 420px; color: var(--ink); }
       .ov-row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }`,
    ],
    template: `<div class="ov">
      <div class="ov-row"><span>Off</span><pn-switch label="Off" /></div>
      <div class="ov-row"><span>On</span><pn-switch label="On" [checked]="true" /></div>
      <div class="ov-row"><span>Off, disabled</span><pn-switch label="Off, disabled" disabled /></div>
      <div class="ov-row"><span>On, disabled</span><pn-switch label="On, disabled" [checked]="true" disabled /></div>
      <div class="ov-row"><span>Locked form control</span><pn-switch label="Locked form control" [formControl]="locked" /></div>
    </div>`,
  }),
};
