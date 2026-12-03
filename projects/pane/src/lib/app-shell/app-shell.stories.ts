import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnIcon } from '../icon/icon.component';
import { PnListRow } from '../list-row/list-row.component';
import { PnList } from '../list/list.component';
import { PnNavBar } from '../nav-bar/nav-bar.component';
import type { PnNavSection } from '../sidebar/sidebar.component';
import { PnAppShell } from './app-shell.component';

const SECTIONS: PnNavSection[] = [
  {
    items: [
      { value: 'home', label: 'Home', icon: 'home' },
      { value: 'bookings', label: 'Bookings', icon: 'calendar', badge: 3 },
      { value: 'accounts', label: 'Accounts', icon: 'wallet' },
      { value: 'more', label: 'More', icon: 'more', desktop: false },
    ],
  },
  {
    title: 'Manage',
    items: [
      { value: 'documents', label: 'Documents', icon: 'folder', mobile: false },
      { value: 'settings', label: 'Settings', icon: 'settings', mobile: false },
    ],
  },
];

const meta: Meta<PnAppShell> = {
  title: 'Components/AppShell',
  component: PnAppShell,
  decorators: [moduleMetadata({ imports: [PnIcon, PnList, PnListRow, PnNavBar] })],
  parameters: {
    layout: 'fullscreen',
    docs: {
      // The bars are placed on the window, so that the docs page needs a frame of its own.
      story: { inline: false, iframeHeight: 640 },
      description: {
        component:
          'The frame of an app, once and outermost: `<pn-app-shell [sections]="sections" [(value)]="page">…</pn-app-shell>` or with `[items]`. A Sidebar from 840px (a rail up to 1200px), below it a TabBar with the first five entries. `mobile: false` and `desktop: false` keep an entry out of one of them. `bleed` lets the content run edge to edge. The NavBar of each area lives in the content.',
      },
    },
  },
};
export default meta;

/** One area with its NavBar; the width of the window decides about the navigation. */
export const Overview: StoryObj<PnAppShell> = {
  render: () => ({
    props: { sections: SECTIONS },
    // Below 840px the glass of the NavBar reaches the edges of the window, over the page margins of the shell.
    styles: [
      `.ov-mark { color: var(--accent); }
       .ov-list { margin-top: var(--space-4); }
       .ov-nav { margin: 0 calc(-1 * var(--space-4)); }
       @media (min-width: 600px) { .ov-nav { margin: 0 calc(-1 * var(--space-5)); } }
       @media (min-width: 840px) { .ov-nav { margin: 0; } }`,
    ],
    template: `<pn-app-shell [sections]="sections" value="bookings">
      <pn-icon pnHeader class="ov-mark" name="grid" />
      <span pnHeader>Pane</span>
      <pn-icon pnFooter name="user" />
      <span pnFooter>Household</span>
      <pn-nav-bar class="ov-nav" title="Bookings" />
      <pn-list class="ov-list" header="This week">
        <pn-list-row title="Rent" subtitle="Giro" icon="home" />
        <pn-list-row title="Groceries" subtitle="Cash" icon="wallet" />
        <pn-list-row title="Train ticket" subtitle="Giro" icon="calendar" />
      </pn-list>
    </pn-app-shell>`,
  }),
};
