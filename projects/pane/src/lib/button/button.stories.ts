import type { Meta, StoryObj } from '@storybook/angular';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnButton } from './button.component';

const meta: Meta<PnButton> = {
  title: 'Components/Button',
  component: PnButton,
  parameters: {
    docs: {
      description: {
        component:
          'Pill-shaped button on the native `<button>`: `<button pnButton variant="tinted">…</button>`. `filled` is the one primary action of a screen; `destructive` is `danger` text on thick glass, never filled red. `loading` shows a spinner and disables the button. `trailingIcon` puts an icon after the label. Labels start with a verb, in sentence case, on one line.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnButton & { text: string }>;

/** Interactive: every input. Not part of the screenshot suite – the other stories show the states. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: {
    text: 'Book appointment',
    variant: 'filled',
    size: 'md',
    block: false,
    loading: false,
    disabled: false,
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['filled', 'glass', 'tinted', 'plain', 'destructive'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    icon: {
      control: 'select',
      options: ['none', ...Object.keys(PN_ICON_PATHS)],
      mapping: { none: undefined },
    },
    trailingIcon: {
      control: 'select',
      options: ['none', ...Object.keys(PN_ICON_PATHS)],
      mapping: { none: undefined },
    },
  },
  render: (args) => ({
    props: args,
    template: `<button pnButton [variant]="variant" [size]="size" [block]="block" [loading]="loading" [disabled]="disabled" [icon]="icon" [trailingIcon]="trailingIcon">{{ text }}</button>`,
  }),
};

const styles = [
  `.ov { display: grid; gap: var(--space-5); color: var(--ink); }
   .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
   .ov-label { width: 100%; color: var(--ink-muted); }`,
];

/** The five variants, then the secondary ones with an icon. One filled button, as on a real screen. */
export const Variants: Story = {
  render: () => ({
    styles,
    template: `<div class="ov">
      <div class="ov-row">
        <span class="ov-label t-caption">filled · tinted · glass · plain · destructive</span>
        <button pnButton>Save</button>
        <button pnButton variant="tinted">Save for later</button>
        <button pnButton variant="glass">Share</button>
        <button pnButton variant="plain">Cancel</button>
        <button pnButton variant="destructive">Delete</button>
      </div>
      <div class="ov-row">
        <span class="ov-label t-caption">with icon</span>
        <button pnButton variant="tinted" icon="heart">Save for later</button>
        <button pnButton variant="glass" icon="arrow-right">Continue</button>
        <button pnButton variant="plain" icon="close">Cancel</button>
        <button pnButton variant="destructive" icon="trash">Delete</button>
      </div>
    </div>`,
  }),
};

/** Sizes, a section action (tinted sm), loading, disabled and the final actions at the bottom (lg block) – the one filled button. */
export const SizesAndStates: Story = {
  render: () => ({
    styles,
    template: `<div class="ov">
      <div class="ov-row">
        <span class="ov-label t-caption">sm · md · lg</span>
        <button pnButton variant="tinted" size="sm">Save</button>
        <button pnButton variant="tinted">Save</button>
        <button pnButton variant="tinted" size="lg">Save</button>
      </div>
      <div class="ov-row">
        <span class="ov-label t-caption">section action · loading · disabled</span>
        <button pnButton variant="tinted" size="sm" icon="plus">Add savings rate</button>
        <button pnButton variant="tinted" loading>Save</button>
        <button pnButton variant="plain" loading>Save</button>
        <button pnButton variant="tinted" disabled>Save</button>
        <button pnButton variant="plain" disabled>Cancel</button>
      </div>
      <div class="ov-row">
        <span class="ov-label t-caption">lg block – final actions at the bottom</span>
        <button pnButton size="lg" block>Book appointment</button>
        <button pnButton variant="tinted" size="lg" block>Not now</button>
      </div>
    </div>`,
  }),
};

/** Trailing icon (3.19.0): a chevron for a button that opens a choice, an arrow that leads on; a long label is cut, the icon stays. */
export const TrailingIcon: Story = {
  render: () => ({
    styles: [...styles, `.ov-narrow { display: flex; max-width: 180px; }`],
    template: `<div class="ov">
      <div class="ov-row">
        <span class="ov-label t-caption">opens a choice · leads on</span>
        <button pnButton variant="plain" size="sm" trailingIcon="chevron-down" aria-haspopup="dialog">Private</button>
        <button pnButton variant="tinted" trailingIcon="arrow-right">Continue</button>
      </div>
      <div class="ov-row">
        <span class="ov-label t-caption">long label, cut with “…”</span>
        <div class="ov-narrow">
          <button pnButton variant="plain" size="sm" trailingIcon="chevron-down" aria-haspopup="dialog">Shared flat of the whole family</button>
        </div>
      </div>
    </div>`,
  }),
};
