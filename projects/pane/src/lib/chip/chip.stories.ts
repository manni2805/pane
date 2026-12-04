import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnChip } from './chip.component';

const meta: Meta<PnChip> = {
  title: 'Components/Chip',
  component: PnChip,
  parameters: {
    docs: {
      description: {
        component:
          'Toggleable filter of thin glass, in horizontally scrolling rows: `<pn-chip icon="heart" [(selected)]="on">Favourites</pn-chip>`. One or two words, no counts. Selected: inverted. A custom svg goes into the `pnIcon` slot.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnChip>;

/** Not selected and selected, with and without an icon, a custom svg, a label cut with … in a narrow place, and disabled. */
export const Overview: Story = {
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  render: () => ({
    props: {
      off: new FormControl({ value: false, disabled: true }),
      on: new FormControl({ value: true, disabled: true }),
    },
    styles: [
      `.ov { display: grid; gap: var(--space-5); color: var(--ink); }
       .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
       .ov-narrow { display: flex; width: 140px; }
       .ov-label { width: 100%; color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <div class="ov-row">
        <span class="ov-label t-caption">text</span>
        <pn-chip [selected]="true">All</pn-chip>
        <pn-chip>Nearby</pn-chip>
        <pn-chip>Open now</pn-chip>
      </div>
      <div class="ov-row">
        <span class="ov-label t-caption">with icon</span>
        <pn-chip icon="heart" [selected]="true">Favourites</pn-chip>
        <pn-chip icon="calendar">This week</pn-chip>
        <pn-chip
          ><svg pnIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
            <path d="M12 4 20 19H4Z" /></svg
          >Own icon</pn-chip
        >
      </div>
      <div class="ov-row">
        <span class="ov-label t-caption">narrow</span>
        <div class="ov-narrow"><pn-chip>Recommended restaurants</pn-chip></div>
      </div>
      <div class="ov-row">
        <span class="ov-label t-caption">disabled form control</span>
        <pn-chip [formControl]="off">Closed</pn-chip>
        <pn-chip [formControl]="on">Locked</pn-chip>
      </div>
    </div>`,
  }),
};
