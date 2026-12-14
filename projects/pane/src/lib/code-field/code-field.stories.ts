import { type Meta, type StoryObj } from '@storybook/angular';
import { PnCodeField } from './code-field.component';

const meta: Meta<PnCodeField> = {
  title: 'Components/CodeField',
  component: PnCodeField,
  parameters: {
    docs: {
      description: {
        component:
          'Field for a one-time code: `<pn-code-field label="Code from the app" [(value)]="code" (completed)="submit()" />` or with a form control. One native input, so pasting, password managers, the code suggestion of the phone and screen readers work. Only digits stay (“123 456” becomes “123456”), up to `length`. The app may submit on `completed`, but keeps a visible button. Not for recovery codes – those are a `pn-text-field`.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnCodeField>;

/** Empty, entered, with a hint, with an error and disabled. */
export const Overview: Story = {
  render: () => ({
    styles: [`.ov { display: grid; gap: var(--space-4); max-width: 420px; color: var(--ink); }`],
    template: `<div class="ov">
      <pn-code-field label="Code from the app" />
      <pn-code-field label="Code from the app" value="012345" />
      <pn-code-field label="Code from the text message" value="4711" [length]="8" hint="Eight digits. It can take a minute to arrive." />
      <pn-code-field label="Code from the app" value="111777" hint="Not shown" error="This code is wrong or has expired. Enter the current one." />
      <pn-code-field label="Code from the app" value="012345" disabled />
    </div>`,
  }),
};

/** In the width of a 320px phone, with normal and with large text: eight digits still fit. */
export const NarrowAndLargeText: Story = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-6); width: 288px; color: var(--ink); }
       .ov-large { --pn-text-scale: 1.5; }`,
    ],
    template: `<div class="ov">
      <pn-code-field label="Code from the text message" value="12345678" [length]="8" hint="Eight digits. It can take a minute to arrive." />
      <div class="ov-large">
        <pn-code-field label="Code from the text message" value="12345678" [length]="8" error="This code is wrong or has expired. Enter the current one." />
      </div>
    </div>`,
  }),
};

/** Interactive: type or paste a code with a space. Not part of the screenshot suite. */
export const Playground: Story = {
  tags: ['skip-visual'],
  render: () => ({
    props: { code: '', done: '' },
    template: `<pn-code-field label="Code from the app" [(value)]="code" (completed)="done = $event" />
      <p class="t-footnote">value: <output id="value">{{ code }}</output> · completed: <output id="completed">{{ done }}</output></p>`,
  }),
};
