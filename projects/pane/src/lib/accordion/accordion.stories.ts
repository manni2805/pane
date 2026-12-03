import type { Meta, StoryObj } from '@storybook/angular';
import { PnAccordion, type PnAccordionItem } from './accordion.component';

const HELP: PnAccordionItem[] = [
  {
    title: 'Can I change a booking later?',
    content: 'Yes. Open the booking and tap “Edit”. The change counts for all reports.',
  },
  { title: 'Who can see my data?', content: 'Only people you invite to the household.' },
  { title: 'How do I export everything?', content: 'Settings, then “Export”. You get a CSV file.' },
];

const meta: Meta<PnAccordion> = {
  title: 'Components/Accordion',
  component: PnAccordion,
  parameters: {
    docs: {
      description: {
        component:
          'Expandable sections for content not everyone needs: `<pn-accordion [items]="questions" [(open)]="open" />`. One section is open at a time; with `multiple` everything stays open. `open` holds the indexes of the open sections. Title and content are text or a `TemplateRef`.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnAccordion>;

export const Playground: Story = {
  tags: ['skip-visual'],
  args: { items: HELP, multiple: false, open: [] },
};

/** Closed, one section open, and several open with `multiple` and a template as content. */
export const Overview: Story = {
  render: () => ({
    props: {
      help: HELP,
      room: [
        { title: 'Equipment', content: 'Kitchen, washing machine, desk.' },
        { title: 'Getting there', content: 'Ten minutes on foot from the station.' },
      ],
    },
    styles: [
      `.ov { display: grid; gap: var(--space-3); max-width: 480px; color: var(--ink); }
       .ov-label { color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <span class="ov-label t-caption">closed</span>
      <pn-accordion [items]="[{ title: 'What does it cost?', content: 'Nothing.' }]" />
      <span class="ov-label t-caption">one section open</span>
      <pn-accordion [items]="help" [open]="[0]" />
      <span class="ov-label t-caption">multiple</span>
      <pn-accordion [items]="[{ title: houseRules, content: rules }].concat(room)" multiple [open]="[0, 2]" />
      <ng-template #houseRules>House rules</ng-template>
      <ng-template #rules>Quiet from <strong>10 pm</strong>, no smoking.</ng-template>
    </div>`,
  }),
};
