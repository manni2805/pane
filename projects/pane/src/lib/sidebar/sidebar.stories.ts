import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnIcon } from '../icon/icon.component';
import { PnSidebar, type PnNavItem, type PnNavSection } from './sidebar.component';

const ITEMS: PnNavItem[] = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'bookings', label: 'Bookings', icon: 'calendar' },
  { value: 'inbox', label: 'Inbox', icon: 'mail', badge: 12 },
  { value: 'clients', label: 'Clients', icon: 'user' },
];
const SECTIONS: PnNavSection[] = [
  { items: ITEMS },
  {
    title: 'Manage',
    items: [
      { value: 'documents', label: 'Documents', icon: 'folder' },
      { value: 'settings', label: 'Settings', icon: 'settings' },
      { value: 'help', label: 'Help', icon: 'help', href: '#help' },
    ],
  },
];

const meta: Meta<PnSidebar> = {
  title: 'Components/Sidebar',
  component: PnSidebar,
  decorators: [moduleMetadata({ imports: [PnIcon] })],
  parameters: {
    docs: {
      description: {
        component:
          'Glass side bar for the main navigation on desktop: `<pn-sidebar [sections]="sections" [(value)]="page" />` or with `[items]`. Entries with `href` are links. `collapsed` fixes the rail (`true`) or the full width (`false`); without it the AppShell decides. `pnHeader` and `pnFooter` take several elements; the rail shows only the first one. Normally it sits inside an AppShell.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnSidebar>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the forms. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: {
    sections: SECTIONS,
    value: 'home',
    header: 'Pane',
    footer: 'Household',
    collapsed: false,
  },
  argTypes: { material: { control: 'inline-radio', options: ['regular', 'thin', 'thick'] } },
};

/** Expanded with sections, header and footer; the rail with the same content; plain items on thick glass. */
export const Overview: Story = {
  render: () => ({
    props: { sections: SECTIONS, items: ITEMS },
    styles: [
      `.ov { display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--space-4); color: var(--ink); }
       .ov-tall { height: 560px; }
       .ov-mark { color: var(--accent); }
       .ov-plain { height: auto; }`,
    ],
    template: `<div class="ov">
      <div class="ov-tall">
        <pn-sidebar [sections]="sections" value="bookings" [collapsed]="false" label="Expanded navigation">
          <pn-icon pnHeader class="ov-mark" name="grid" />
          <span pnHeader>Pane</span>
          <pn-icon pnFooter name="user" />
          <span pnFooter>Household</span>
        </pn-sidebar>
      </div>
      <div class="ov-tall">
        <pn-sidebar [sections]="sections" value="bookings" collapsed label="Navigation rail">
          <pn-icon pnHeader class="ov-mark" name="grid" />
          <span pnHeader>Pane</span>
          <pn-icon pnFooter name="user" />
          <span pnFooter>Household</span>
        </pn-sidebar>
      </div>
      <pn-sidebar [items]="items" value="inbox" material="thick" label="Plain navigation" class="ov-plain" />
    </div>`,
  }),
};
