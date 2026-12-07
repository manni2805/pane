import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnAvatar } from '../avatar/avatar.component';
import { PnAvatarGroup } from './avatar-group.component';

const meta: Meta<PnAvatarGroup> = {
  title: 'Components/AvatarGroup',
  component: PnAvatarGroup,
  decorators: [moduleMetadata({ imports: [PnAvatar] })],
  parameters: {
    docs: {
      description: {
        component:
          'Overlapping avatars: `<pn-avatar-group label="Participants"><pn-avatar name="…" /> …</pn-avatar-group>`. Avatars beyond `max` (default 4) are summed up as “+3”. Give the group the same `size` as its avatars.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnAvatarGroup>;

/** Everyone fits, the default maximum, and a small group with its own maximum. */
export const Overview: Story = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-5); max-width: 420px; color: var(--ink); }
       .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
       .ov-label { width: 100%; color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <div class="ov-row">
        <pn-avatar-group label="Team">
          <pn-avatar name="Person A" /><pn-avatar name="Person B" /><pn-avatar name="Person C" />
        </pn-avatar-group>
      </div>
      <div class="ov-row">
        <pn-avatar-group label="Participants">
          <pn-avatar name="Person A" /><pn-avatar name="Person B" /><pn-avatar name="Person C" />
          <pn-avatar name="Person D" /><pn-avatar name="Person E" /><pn-avatar name="Person F" />
          <pn-avatar name="Person G" />
        </pn-avatar-group>
      </div>
      <div class="ov-row">
        <pn-avatar-group label="Reviewers" size="sm" max="2">
          <pn-avatar name="Person A" size="sm" /><pn-avatar name="Person B" size="sm" />
          <pn-avatar name="Person C" size="sm" /><pn-avatar name="Person D" size="sm" />
        </pn-avatar-group>
      </div>
    </div>`,
  }),
};
