import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnArtwork } from '../artwork/artwork.component';
import { PnIconButton } from '../icon-button/icon-button.component';
import { PnPageDots } from '../page-dots/page-dots.component';
import { PnMediaTile } from './media-tile.component';

/** A drawn landscape instead of a photo, so that the story needs no network. */
const PHOTO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#9cc3d5"/><path d="M0 210 110 90l80 80 60-50 150 110v70H0z" fill="#4f7a6b"/><path d="M0 240h400v60H0z" fill="#2f5560"/></svg>',
)}`;

const meta: Meta<PnMediaTile> = {
  title: 'Components/MediaTile',
  component: PnMediaTile,
  decorators: [moduleMetadata({ imports: [PnArtwork, PnIconButton, PnPageDots] })],
  parameters: {
    docs: {
      description: {
        component:
          'Image or video tile: `<pn-media-tile src="…" alt="…" title="…" subtitle="…">`. Glass controls go into the corners (`pnTopStart`, `pnTopEnd`, `pnBottomStart`, `pnBottomEnd`), titles below the image. The `pnMedia` slot shows without `src` and when the picture does not load.',
      },
    },
  },
};
export default meta;

/** Picture with controls, placeholder artwork without `src`, a picture that does not load, and another ratio. */
export const Overview: StoryObj<PnMediaTile> = {
  render: () => ({
    props: { photo: PHOTO },
    styles: [
      `.ov { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; gap: var(--space-3);
         max-width: 640px; color: var(--ink); }
       .ov-wide { grid-column: 1 / -1; }`,
    ],
    template: `<div class="ov">
      <pn-media-tile class="ov-wide" [src]="photo" alt="Mountains behind a lake" title="Cabin at the lake" subtitle="2 nights, from €180">
        <button pnIconButton pnTopStart icon="share" label="Share the cabin"></button>
        <button pnIconButton pnTopEnd icon="heart" label="Save the cabin"></button>
        <pn-page-dots pnBottomStart count="4" current="0" glass />
        <button pnIconButton pnBottomEnd icon="more" label="More about the cabin"></button>
      </pn-media-tile>
      <pn-media-tile title="No photo yet" subtitle="Artwork from the seed">
        <pn-artwork pnMedia fill seed="no-photo" />
        <button pnIconButton pnTopEnd icon="heart" label="Save the entry without a photo"></button>
      </pn-media-tile>
      <pn-media-tile src="data:image/png;base64,AAAA" alt="Photo that does not load" title="Does not load">
        <pn-artwork pnMedia fill variant="orbit" />
      </pn-media-tile>
      <pn-media-tile [src]="photo" ratio="1 / 1">
      </pn-media-tile>
      <pn-media-tile [src]="photo" ratio="1 / 1">
        <span pnTitle>Title from a <em>slot</em></span>
      </pn-media-tile>
    </div>`,
  }),
};
