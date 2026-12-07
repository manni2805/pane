import { type Meta, type StoryObj } from '@storybook/angular';
import { PnAvatar } from './avatar.component';

// An abstract picture as a data URI: no network and no real person.
const PHOTO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#b9d3d6"/><circle cx="32" cy="25" r="12" fill="#35666c"/><path d="M8 64a24 24 0 0 1 48 0z" fill="#35666c"/></svg>',
  );

const meta: Meta<PnAvatar> = {
  title: 'Components/Avatar',
  component: PnAvatar,
  parameters: {
    docs: {
      description: {
        component:
          'Round picture of a person: `<pn-avatar name="…" src="…" size="sm" />`. Without a photo it shows up to two initials, without a name a person icon. `name` is the accessible name; without it the avatar is decorative. Only for people.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnAvatar>;

/** Photo, initials and person icon in the three sizes. */
export const Overview: Story = {
  render: () => ({
    props: { photo: PHOTO },
    styles: [
      `.ov { display: grid; gap: var(--space-5); max-width: 420px; color: var(--ink); }
       .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
       .ov-label { width: 100%; color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <div class="ov-row">
        <span class="ov-label t-caption">photo</span>
        <pn-avatar name="Person one" [src]="photo" size="sm" />
        <pn-avatar name="Person one" [src]="photo" />
        <pn-avatar name="Person one" [src]="photo" size="lg" />
      </div>
      <div class="ov-row">
        <span class="ov-label t-caption">initials</span>
        <pn-avatar name="Person two" size="sm" />
        <pn-avatar name="Person two" />
        <pn-avatar name="Person two" size="lg" />
      </div>
      <div class="ov-row">
        <span class="ov-label t-caption">without a name</span>
        <pn-avatar size="sm" />
        <pn-avatar />
        <pn-avatar size="lg" />
      </div>
    </div>`,
  }),
};
