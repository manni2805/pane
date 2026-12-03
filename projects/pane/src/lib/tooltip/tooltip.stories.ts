import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnIconButton } from '../icon-button/icon-button.component';
import { PnTooltip } from './tooltip.component';

const meta: Meta<PnTooltip> = {
  title: 'Components/Tooltip',
  component: PnTooltip,
  decorators: [moduleMetadata({ imports: [PnIconButton] })],
  parameters: {
    docs: {
      description: {
        component:
          'Shows the name of an icon-only control on pointer devices: `<pn-tooltip label="Search"><button pnIconButton icon="search" label="Search"></button></pn-tooltip>`. Appears after about 400 ms of hover and immediately on keyboard focus, never on touch. The class `pn-tip-open` shows it permanently for previews.',
      },
    },
  },
};
export default meta;

/** The four sides (shown permanently with `pn-tip-open`) and a label that is cut at 240 px. */
export const Overview: StoryObj<PnTooltip> = {
  render: () => ({
    styles: [`.ov { display: grid; justify-items: center; gap: 64px; padding: 64px 0; }`],
    template: `<div class="ov">
      <pn-tooltip class="pn-tip-open" label="Search">
        <button pnIconButton icon="search" label="Search"></button>
      </pn-tooltip>
      <pn-tooltip class="pn-tip-open" side="bottom" label="Notifications">
        <button pnIconButton icon="bell" label="Notifications"></button>
      </pn-tooltip>
      <pn-tooltip class="pn-tip-open" side="start" label="Edit">
        <button pnIconButton icon="edit" label="Edit"></button>
      </pn-tooltip>
      <pn-tooltip class="pn-tip-open" side="end" label="Close">
        <button pnIconButton icon="close" label="Close"></button>
      </pn-tooltip>
      <pn-tooltip class="pn-tip-open" label="A label far too long for a tooltip of one to three words">
        <button pnIconButton icon="more" label="More"></button>
      </pn-tooltip>
    </div>`,
  }),
};
