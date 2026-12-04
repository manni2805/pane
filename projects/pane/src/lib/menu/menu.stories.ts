import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnIconButton } from '../icon-button/icon-button.component';
import { PnIconGroup } from '../icon-group/icon-group.component';
import { PnMenu, PnMenuTrigger, type PnMenuItem } from './menu.component';

const ITEMS: PnMenuItem[] = [
  { label: 'Edit', icon: 'edit' },
  { label: 'Duplicate', icon: 'copy' },
  { label: 'Share', icon: 'share', disabled: true },
  { label: 'Delete', icon: 'trash', destructive: true },
];

const meta: Meta<PnMenu> = {
  title: 'Components/Menu',
  component: PnMenu,
  parameters: {
    docs: {
      description: {
        component:
          'Two to seven actions for one element: `<button pnIconButton icon="more" label="More actions" [pnMenuTrigger]="menu"></button> <pn-menu #menu label="Booking" [items]="items" />`. Or controlled with `open`, `anchor` (element or `{ x, y }` for a context menu) and `closed`. Holding the trigger, dragging onto an entry and releasing picks it. Without `open` and trigger it renders in place (as here in the Overview).',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnMenu>;

/** Rendered in place: icons with a disabled and a destructive entry, and shortcuts without icons. */
export const Overview: Story = {
  render: () => ({
    props: {
      items: ITEMS,
      shortcuts: [
        { label: 'Edit', shortcut: 'E' },
        { label: 'Duplicate', shortcut: 'Ctrl D' },
        { label: 'Delete', shortcut: 'Del', destructive: true },
      ] satisfies PnMenuItem[],
    },
    styles: [
      `.ov { display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--space-6); }`,
    ],
    template: `<div class="ov">
      <pn-menu label="Booking" [items]="items" />
      <pn-menu label="Booking with shortcuts" [items]="shortcuts" />
    </div>`,
  }),
};

/** Presented: from a trigger, from an IconGroup and as a context menu. Not part of the screenshot suite – it needs a click. */
export const Playground: Story = {
  tags: ['skip-visual'],
  decorators: [moduleMetadata({ imports: [PnIconButton, PnIconGroup, PnMenuTrigger] })],
  render: () => ({
    props: { items: ITEMS, point: undefined, open: false },
    styles: [
      `.pg { display: flex; align-items: center; justify-content: space-between; min-height: 320px; color: var(--ink); }`,
    ],
    template: `<div
      class="pg"
      (contextmenu)="$event.preventDefault(); point = { x: $event.clientX, y: $event.clientY }; open = true"
    >
      <button pnIconButton icon="more" label="More actions" [pnMenuTrigger]="menu"></button>
      <span class="t-caption">Right-click anywhere here</span>
      <pn-icon-group label="Actions">
        <button pnIconButton variant="plain" icon="bell" label="Notifications" [badge]="3"></button>
        <button pnIconButton variant="plain" icon="more" label="More" [pnMenuTrigger]="menu"></button>
      </pn-icon-group>
      <pn-menu #menu label="Booking" [items]="items" />
      <pn-menu label="Context menu" align="start" [items]="items" [open]="open" [anchor]="point" (closed)="open = false" />
    </div>`,
  }),
};
