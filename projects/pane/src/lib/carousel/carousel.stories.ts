import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnArtwork } from '../artwork/artwork.component';
import { PnMediaTile } from '../media-tile/media-tile.component';
import { PnCarousel } from './carousel.component';

const meta: Meta<PnCarousel> = {
  title: 'Components/Carousel',
  component: PnCarousel,
  decorators: [moduleMetadata({ imports: [PnArtwork, PnMediaTile] })],
  parameters: {
    docs: {
      description: {
        component:
          'A few slides of the same kind to swipe through: `<pn-carousel label="…" [(index)]="i">` with one direct child per slide. Changes by swiping, arrow keys or the arrows (mouse and trackpad only), never by itself. Put an image, link or button into a `<div>` so that the slide can be named (“2 of 5”).',
      },
    },
  },
};
export default meta;

/** First slide, a middle slide with `peek`, the last slide without dots, and a single slide. */
export const Overview: StoryObj<PnCarousel> = {
  render: () => ({
    styles: [
      `.ov { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); max-width: 360px; color: var(--ink); }
       .ov-label { color: var(--ink-muted); }
       .ov-slide { border-radius: var(--radius-lg); background: var(--surface); padding: var(--space-5) calc(var(--size-touch) + var(--space-5)); }`,
    ],
    template: `<div class="ov">
      <span class="ov-label t-caption">first slide</span>
      <pn-carousel label="Photos of the cabin">
        @for (v of ['dune', 'shore', 'nook']; track v) {
          <pn-media-tile ratio="2 / 1" [title]="'Motif ' + v"><pn-artwork pnMedia fill [variant]="$any(v)" /></pn-media-tile>
        }
      </pn-carousel>
      <span class="ov-label t-caption">peek, second slide</span>
      <pn-carousel label="Collections" peek [index]="1">
        @for (v of ['stack', 'orbit', 'arch']; track v) {
          <div><pn-artwork ratio="2 / 1" [variant]="$any(v)" /></div>
        }
      </pn-carousel>
      <span class="ov-label t-caption">last slide, without dots</span>
      <pn-carousel label="Tips" [index]="1" [dots]="false">
        <div class="ov-slide">Set a budget for every category.</div>
        <div class="ov-slide">Check it once a week.</div>
      </pn-carousel>
      <span class="ov-label t-caption">single slide</span>
      <pn-carousel label="News">
        <div class="ov-slide">Nothing to page through here.</div>
      </pn-carousel>
    </div>`,
  }),
};
