import type { Meta, StoryObj } from '@storybook/angular';
import { PnPageDots } from './page-dots.component';

const meta: Meta<PnPageDots> = {
  title: 'Components/PageDots',
  component: PnPageDots,
  parameters: {
    docs: {
      description: {
        component:
          'Page indicator for two to seven pages: `<pn-page-dots [count]="4" [current]="page()" />`, counted from 0. Display only. Over images with `glass`. More pages get a counter (“3 of 12”).',
      },
    },
  },
};
export default meta;

/** Two, four and seven pages, freely on the background and on thin glass over a picture. */
export const Overview: StoryObj<PnPageDots> = {
  render: () => ({
    styles: [
      `.ov { display: grid; justify-items: start; gap: var(--space-5); color: var(--ink); }
       .ov-label { color: var(--ink-muted); }
       .ov-photo { display: flex; align-items: end; justify-content: center; width: 260px; height: 120px;
         padding: var(--space-3); border-radius: var(--radius-lg); background: var(--accent-tint); }`,
    ],
    template: `<div class="ov">
      <span class="ov-label t-caption">2 · 4 · 7 pages</span>
      <pn-page-dots count="2" current="0" />
      <pn-page-dots count="4" current="1" />
      <pn-page-dots count="7" current="6" label="Photo 7 of 7" />
      <span class="ov-label t-caption">glass over a picture</span>
      <div class="ov-photo"><pn-page-dots count="5" current="2" glass /></div>
    </div>`,
  }),
};
