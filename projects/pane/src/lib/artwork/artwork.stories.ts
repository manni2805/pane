import type { Meta, StoryObj } from '@storybook/angular';
import { PnArtwork } from './artwork.component';

const meta: Meta<PnArtwork> = {
  title: 'Components/Artwork',
  component: PnArtwork,
  parameters: {
    docs: {
      description: {
        component:
          'Abstract picture in the system colours where a photo is missing: `<pn-artwork [seed]="entry.id" />`. The same seed always gives the same picture; `variant` fixes the motif. Decoration: only a `label` makes it an image for screen readers. Inside a `pn-media-tile`: `<pn-artwork pnMedia fill [seed]="…" />`.',
      },
    },
  },
};
export default meta;

/** The six motifs, a mirrored one, pictures from a seed, other ratios and `fill`. */
export const Overview: StoryObj<PnArtwork> = {
  render: () => ({
    props: { variants: ['dune', 'shore', 'nook', 'stack', 'orbit', 'arch'] },
    styles: [
      `.ov { display: grid; gap: var(--space-3); max-width: 640px; color: var(--ink); }
       .ov-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-3); }
       .ov-label { color: var(--ink-muted); }
       .ov-frame { position: relative; height: 96px; overflow: hidden; border-radius: var(--radius-lg); }`,
    ],
    template: `<div class="ov">
      <span class="ov-label t-caption">dune · shore · nook · stack · orbit · arch</span>
      <div class="ov-grid">
        @for (v of variants; track v) {
          <pn-artwork [variant]="v" />
        }
      </div>
      <span class="ov-label t-caption">flip · seed “summer” · seed 7</span>
      <div class="ov-grid">
        <pn-artwork variant="dune" flip />
        <pn-artwork seed="summer" label="Cover of the collection Summer" />
        <pn-artwork [seed]="7" />
      </div>
      <span class="ov-label t-caption">ratio 1 / 1 · 3 / 4 · fill</span>
      <div class="ov-grid">
        <pn-artwork variant="orbit" ratio="1 / 1" />
        <pn-artwork variant="arch" ratio="3 / 4" />
        <div class="ov-frame"><pn-artwork variant="shore" fill /></div>
      </div>
    </div>`,
  }),
};
