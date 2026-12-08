import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnSegmented, type PnSegmentedOption } from './segmented.component';

const PERIOD: PnSegmentedOption[] = [
  { value: 'month', label: 'Month' },
  { value: 'quarter', label: 'Quarter' },
  { value: 'year', label: 'Year' },
];

const meta: Meta<PnSegmented> = {
  title: 'Components/Segmented',
  component: PnSegmented,
  parameters: {
    docs: {
      description: {
        component:
          'Switch between 2–5 equal views of the same data: `<pn-segmented [options]="o" [(value)]="v" label="…" />` or with a form control. Behaves like a radio group: arrow keys change the selection, Tab moves out. Selected: `ink`, semibold, on an `accent-tint` thumb that glides with a spring; press and slide along the group to select on release. Not for navigation – use the TabBar.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnSegmented>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the states. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: { options: PERIOD, value: 'month', label: 'Period' },
};

/**
 * Two, three and five options, nothing selected yet, and a disabled form control: the whole group
 * fades to 40 % (pn-seg-disabled, since specification 3.17.2).
 */
export const Overview: Story = {
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  render: () => ({
    props: {
      two: [
        { value: 'list', label: 'List' },
        { value: 'chart', label: 'Chart' },
      ],
      period: PERIOD,
      locked: new FormControl({ value: 'month', disabled: true }),
      five: [
        { value: '1w', label: '1W' },
        { value: '1m', label: '1M' },
        { value: '3m', label: '3M' },
        { value: '1y', label: '1Y' },
        { value: 'all', label: 'All' },
      ],
    },
    styles: [
      `.ov { display: grid; gap: var(--space-5); max-width: 420px; color: var(--ink); }
       .ov-item { display: grid; gap: var(--space-2); }
       .ov-label { color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <div class="ov-item">
        <span class="ov-label t-caption">2 options</span>
        <pn-segmented [options]="two" value="list" label="View" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">3 options</span>
        <pn-segmented [options]="period" value="quarter" label="Period" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">5 options</span>
        <pn-segmented [options]="five" value="1y" label="Range" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">nothing selected yet</span>
        <pn-segmented [options]="period" label="Period without selection" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">disabled</span>
        <pn-segmented [options]="period" [formControl]="locked" label="Period, locked" />
      </div>
    </div>`,
  }),
};

/**
 * Language switch (brand book, “Language”): every language in its own spelling, with `lang` on its option, so that
 * a screen reader pronounces “Deutsch” in German also in an English app.
 */
export const LanguageSwitch: Story = {
  render: () => ({
    props: {
      languages: [
        { value: 'de', label: 'Deutsch', lang: 'de' },
        { value: 'en', label: 'English', lang: 'en' },
      ] satisfies PnSegmentedOption[],
    },
    styles: [`.ov { max-width: 420px; }`],
    template: `<div class="ov"><pn-segmented [options]="languages" value="de" label="Language" /></div>`,
  }),
};
