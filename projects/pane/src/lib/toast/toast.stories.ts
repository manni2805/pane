import type { Meta, StoryObj } from '@storybook/angular';
import { PnToastComponent } from './toast.component';

const meta: Meta<PnToastComponent> = {
  title: 'Components/Toast',
  component: PnToastComponent,
  parameters: {
    docs: {
      description: {
        component:
          'Short feedback on thick glass that confirms what just happened. Normally shown with `PnToast.show("Appointment saved", { tone, action })` through one `<pn-toaster />` in the app. The tone brings its icon; `danger` is announced immediately, everything else politely. At most one action, as a verb.',
      },
    },
  },
};
export default meta;

/** All tones, an action and a long text. */
export const Overview: StoryObj<PnToastComponent> = {
  render: () => ({
    props: { undo: { label: 'Undo' }, again: { label: 'Send again' } },
    styles: [`.ov { display: grid; gap: var(--space-4); }`],
    template: `<div class="ov">
      <pn-toast>Link copied</pn-toast>
      <pn-toast tone="info">New version available</pn-toast>
      <pn-toast tone="success">Appointment saved</pn-toast>
      <pn-toast tone="warning">Saved without attachment</pn-toast>
      <pn-toast tone="danger" [action]="again">Message not sent</pn-toast>
      <pn-toast [action]="undo">The booking of the household account was moved to the archive</pn-toast>
    </div>`,
  }),
};
