import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PN_ICONS, PnIcon } from './icon.component';

const meta: Meta<PnIcon> = {
  title: 'Components/Icon',
  component: PnIcon,
  parameters: {
    docs: {
      description: {
        component:
          'Line icon on a 24 px grid, stroke 1.75, round caps. It inherits `currentColor`: `ink` by default, `accent` only when active. Without `label` it is decorative; give it a `label` only when the icon alone carries meaning. All icons: Foundations › Icons.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnIcon>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the states. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: { name: 'search', size: 24, strokeWidth: 1.75, label: '' },
  argTypes: {
    name: { control: 'select', options: Object.keys(PN_ICON_PATHS) },
    size: { control: { type: 'number', min: 12, max: 64, step: 4 } },
    strokeWidth: { control: { type: 'number', min: 1, max: 3, step: 0.25 } },
  },
};

/** Sizes, colours, a labelled icon and an app icon from `PN_ICONS`. */
export const Overview: Story = {
  decorators: [
    applicationConfig({
      providers: [
        {
          provide: PN_ICONS,
          useValue: {
            target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
          },
          multi: true,
        },
      ],
    }),
  ],
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-4); color: var(--ink); }
       .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-4); }
       .ov-label { width: 100%; color: var(--ink-muted); }
       .ov-accent { color: var(--accent); }`,
    ],
    template: `<div class="ov">
      <div class="ov-row">
        <span class="ov-label t-caption">16 · 20 · 24 · 32</span>
        <pn-icon name="home" size="16" />
        <pn-icon name="home" size="20" />
        <pn-icon name="home" />
        <pn-icon name="home" size="32" />
      </div>
      <div class="ov-row">
        <span class="ov-label t-caption">ink · accent (active) · filled</span>
        <pn-icon name="heart" />
        <span class="ov-accent"><pn-icon name="heart" /></span>
        <pn-icon name="more" />
      </div>
      <div class="ov-row">
        <span class="ov-label t-caption">label (meaning alone) · app icon (PN_ICONS)</span>
        <pn-icon name="bell" label="Notifications" />
        <pn-icon name="target" />
      </div>
    </div>`,
  }),
};
