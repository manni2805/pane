import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnListRow } from '../list-row/list-row.component';
import { PnList } from '../list/list.component';
import { PnAvatar } from './avatar.component';

// An abstract picture as a data URI: no network and no real person.
const PHOTO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#b9d3d6"/><circle cx="32" cy="25" r="12" fill="#35666c"/><path d="M8 64a24 24 0 0 1 48 0z" fill="#35666c"/></svg>',
  );

// An abstract logo as a data URI: wider than high, so that "contain" shows the whole picture. No real brand.
const LOGO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 48"><rect x="4" y="8" width="40" height="32" rx="6" fill="#35666c"/><circle cx="70" cy="24" r="18" fill="#b9d3d6"/></svg>',
  );

const meta: Meta<PnAvatar> = {
  title: 'Components/Avatar',
  component: PnAvatar,
  decorators: [moduleMetadata({ imports: [PnList, PnListRow] })],
  parameters: {
    docs: {
      description: {
        component:
          'Round picture of a person: `<pn-avatar name="…" src="…" size="sm" />`. Without a photo it shows up to two initials, without a name a person icon. `name` is the accessible name; without it the avatar is decorative. Round for people; `shape="square"` for logos of brands, banks and places.',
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

/** Square (3.19.0), for logos: the whole picture, initials on surface-2, an empty tile without a name, and in a list row. */
export const Square: Story = {
  render: () => ({
    props: { logo: LOGO },
    styles: [
      `.ov { display: grid; gap: var(--space-5); max-width: 420px; color: var(--ink); }
       .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
       .ov-label { width: 100%; color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <div class="ov-row">
        <span class="ov-label t-caption">logo</span>
        <pn-avatar shape="square" name="Example bank" [src]="logo" size="sm" />
        <pn-avatar shape="square" name="Example bank" [src]="logo" />
        <pn-avatar shape="square" name="Example bank" [src]="logo" size="lg" />
      </div>
      <div class="ov-row">
        <span class="ov-label t-caption">initials</span>
        <pn-avatar shape="square" name="Example bank" size="sm" />
        <pn-avatar shape="square" name="Example bank" />
        <pn-avatar shape="square" name="Example bank" size="lg" />
      </div>
      <div class="ov-row">
        <span class="ov-label t-caption">without a name</span>
        <pn-avatar shape="square" size="sm" />
        <pn-avatar shape="square" />
        <pn-avatar shape="square" size="lg" />
      </div>
      <pn-list>
        <pn-list-row title="Current account" subtitle="Example bank" chevron>
          <pn-avatar pnIcon shape="square" [src]="logo" />
        </pn-list-row>
        <pn-list-row title="Savings account" subtitle="Other bank" selected (click)="(0)">
          <pn-avatar pnIcon shape="square" initials="OB" />
        </pn-list-row>
      </pn-list>
    </div>`,
  }),
};
