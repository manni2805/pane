import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnIconGroup } from '../icon-group/icon-group.component';
import { PnIconButton } from './icon-button.component';

const meta: Meta<PnIconButton> = {
  title: 'Components/IconButton',
  component: PnIconButton,
  decorators: [moduleMetadata({ imports: [PnIconGroup] })],
  parameters: {
    docs: {
      description: {
        component:
          'Round button with an icon only: `<button pnIconButton icon="bell" label="Notifications"></button>`. `label` is required. Counters are numbers (“9+” from 10). Two actions side by side sit in one `<pn-icon-group>` with `variant="plain"`.',
      },
    },
  },
};
export default meta;

/** Variants, counter, disabled and the IconGroup with one and two buttons. */
export const Overview: StoryObj<PnIconButton> = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-5); color: var(--ink); }
       .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
       .ov-label { width: 100%; color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <div class="ov-row">
        <span class="ov-label t-caption">glass · accent · counter · disabled</span>
        <button pnIconButton icon="search" label="Search"></button>
        <button pnIconButton variant="accent" icon="plus" label="Add booking"></button>
        <button pnIconButton icon="bell" label="Notifications" [badge]="3"></button>
        <button pnIconButton icon="bell" label="Messages" [badge]="12"></button>
        <button pnIconButton icon="close" label="Close" disabled></button>
      </div>
      <div class="ov-row">
        <span class="ov-label t-caption">IconGroup: two actions · one action</span>
        <pn-icon-group label="Actions">
          <button pnIconButton variant="plain" icon="bell" label="Notifications" [badge]="3"></button>
          <button pnIconButton variant="plain" icon="plus" label="Create"></button>
        </pn-icon-group>
        <pn-icon-group label="Single action">
          <button pnIconButton variant="plain" icon="bell" label="Notifications"></button>
        </pn-icon-group>
      </div>
    </div>`,
  }),
};
