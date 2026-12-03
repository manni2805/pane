import type { Meta, StoryObj } from '@storybook/angular';
import { PnTabs, type PnTabsItem } from './tabs.component';

const ITEMS: PnTabsItem[] = [
  { value: 'overview', label: 'Overview', content: 'Everything about the client at a glance.' },
  { value: 'bookings', label: 'Bookings', badge: 12, content: 'Twelve bookings this year.' },
  { value: 'documents', label: 'Documents', badge: 0, content: 'No documents yet.' },
];

const meta: Meta<PnTabs> = {
  title: 'Components/Tabs',
  component: PnTabs,
  parameters: {
    docs: {
      description: {
        component:
          'Sections of a page on desktop: `<pn-tabs [items]="items" [(value)]="section" label="Client" />`. `content` is a string or a `TemplateRef`; without it the app renders the content. Arrow keys, Home and End switch the tab. If the tabs do not fit, the strip scrolls. On phones use Segmented or separate screens.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnTabs>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the states. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: { items: ITEMS, value: 'overview', label: 'Client' },
};

/** Badges and panel, icons without panel, a rich panel, a strip that scrolls. `data-reduce-motion`: panels do not fade in. */
export const Overview: Story = {
  render: () => ({
    props: {
      items: ITEMS,
      icons: [
        { value: 'list', label: 'List', icon: 'menu' },
        { value: 'calendar', label: 'Calendar', icon: 'calendar' },
        { value: 'files', label: 'Files', icon: 'folder' },
      ],
      many: [
        'Master data',
        'Contracts',
        'Invoices and reminders of all years',
        'Payments',
        'Notes',
      ].map((label) => ({ value: label, label })),
    },
    styles: [
      `.ov { display: grid; gap: var(--space-6); grid-template-columns: minmax(0, 480px); color: var(--ink); }
       .ov-item { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-2); }
       .ov-label { color: var(--ink-muted); }`,
    ],
    template: `<div class="ov" data-reduce-motion>
      <div class="ov-item">
        <span class="ov-label t-caption">badges and panel</span>
        <pn-tabs [items]="items" value="bookings" label="Client" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">icons, the app renders the content</span>
        <pn-tabs [items]="icons" label="Views" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">panel from a template</span>
        <ng-template #rich><strong>Two contracts</strong>, one ends soon.</ng-template>
        <pn-tabs [items]="[{ value: 'a', label: 'Contracts', content: rich }, { value: 'b', label: 'Notes' }]" label="Contracts" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">strip scrolls, a long label is cut with …</span>
        <pn-tabs [items]="many" value="Contracts" label="Many sections" />
      </div>
    </div>`,
  }),
};
