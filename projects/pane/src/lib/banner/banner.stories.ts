import { type Meta, type StoryObj } from '@storybook/angular';
import { PnBanner } from './banner.component';

const meta: Meta<PnBanner> = {
  title: 'Components/Banner',
  component: PnBanner,
  parameters: {
    docs: {
      description: {
        component:
          'Note in the content that stays until the state changes: `<pn-banner tone="warning" title="…" [action]="{ label, onClick }" (closed)="hide()">…</pn-banner>`. At most one per screen. The close button appears only with a `(closed)` listener; `secondaryAction` postpones and needs an `action`.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnBanner>;

/** The four tones; with an action, a second action and a close button. A real screen has one. */
export const Overview: Story = {
  render: () => ({
    props: {
      choose: { label: 'Choose plan', onClick: () => undefined },
      later: { label: 'Later', onClick: () => undefined },
      retry: { label: 'Try again', onClick: () => undefined },
    },
    styles: [
      `.ov { display: grid; gap: var(--space-5); max-width: 420px; color: var(--ink); }
       .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
       .ov-label { width: 100%; color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <pn-banner title="New version available" (closed)="(0)">It is installed at the next start.</pn-banner>
      <pn-banner tone="success">All accounts are up to date.</pn-banner>
      <pn-banner
        tone="warning"
        title="Trial ends in 3 days"
        [action]="choose"
        [secondaryAction]="later"
        (closed)="(0)"
        >Choose a plan to keep your data.</pn-banner
      >
      <pn-banner tone="danger" title="Payment failed" [action]="retry"
        >Check your payment method and try again.</pn-banner
      >
    </div>`,
  }),
};
