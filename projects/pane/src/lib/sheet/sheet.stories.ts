import { Component, inject } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnButton } from '../button/button.component';
import { PnSheetOffline } from './sheet-offline.component';
import { PnSheetComponent } from './sheet.component';
import { PN_SHEET_DATA, PnSheet, PnSheetRef } from './sheet.service';

const meta: Meta<PnSheetComponent> = {
  title: 'Components/Sheet',
  component: PnSheetComponent,
  decorators: [moduleMetadata({ imports: [PnButton, PnSheetOffline] })],
  parameters: {
    docs: {
      description: {
        component:
          'Bottom sheet of thick glass for one focused task: `<pn-sheet title="…" [open]="open()" (closed)="open.set(false)">`. With `open` it presents itself with scrim, motion and scroll lock; without `open` it renders in place (as here in the Overview). Buttons at the bottom edge go into the `pnActions` slot. From code: `PnSheet.open(Component, data, { title })`.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnSheetComponent>;

/** Rendered in place: a task with stacked actions, and a sheet with content only. */
export const Overview: Story = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-6); color: var(--ink); }
       .ov p { margin: 0; color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <pn-sheet title="Edit booking" [autoFocus]="false">
        <p class="t-body">Groceries on the household account.</p>
        <button pnActions pnButton size="lg" block>Save</button>
        <button pnActions pnButton variant="destructive" size="lg" block>Delete booking</button>
        <button pnActions pnButton variant="plain" size="lg" block>Cancel</button>
      </pn-sheet>
      <pn-sheet [autoFocus]="false">
        <span pnTitle>Details without actions</span>
        <p class="t-body">The actions bar is only there when there are actions.</p>
      </pn-sheet>
    </div>`,
  }),
};

/**
 * Offline (spec 3.16.0): the line with `wifi-off` and the reason sits above the buttons, the primary action is
 * disabled and points at the reason; `plain` buttons stay usable.
 */
export const Offline: Story = {
  render: () => ({
    styles: [`.ov { color: var(--ink); }`],
    template: `<div class="ov">
      <pn-sheet title="Edit booking" [autoFocus]="false">
        <p class="t-body">Groceries on the household account.</p>
        <p pnActions pnSheetOffline id="sheet-offline-reason">
          Saving needs a connection. Your input stays until you close the sheet.
        </p>
        <button pnActions pnButton size="lg" block disabled aria-describedby="sheet-offline-reason">
          Save
        </button>
        <button pnActions pnButton variant="plain" size="lg" block>Cancel</button>
      </pn-sheet>
    </div>`,
  }),
};

/**
 * Presented with `open`, as an app shows it, without a click: on the phone anchored to the bottom edge with
 * grabber, rounded top corners and the scrim over the page; from 840px a centred window with four rounded corners
 * and without grabber. `autoFocus` is off so that the screenshot shows the sheet as after a tap, without a focus ring.
 */
export const Presented: Story = {
  render: () => ({
    styles: [
      `.page { display: grid; gap: var(--space-3); max-width: var(--size-content-max); color: var(--ink); }
       .page h1 { margin: 0 0 var(--space-2); }
       .page p { margin: 0; padding: var(--space-3) var(--space-4); border-radius: var(--radius-md); background: var(--surface); }`,
    ],
    template: `<div class="page">
        <h1 class="t-large-title">Household</h1>
        <p class="t-body">Groceries · €42.80</p>
        <p class="t-body">Rent · €950.00</p>
        <p class="t-body">Electricity · €64.00</p>
        <p class="t-body">Internet · €39.99</p>
      </div>
      <pn-sheet title="Edit booking" open [autoFocus]="false">
        <p class="t-body">Groceries on the household account, €42.80 on 7 December.</p>
        <button pnActions pnButton size="lg" block>Save</button>
        <button pnActions pnButton variant="plain" size="lg" block>Cancel</button>
      </pn-sheet>`,
  }),
};

@Component({
  selector: 'pn-story-sheet-content',
  imports: [PnButton],
  template: `<p class="t-body">Booking {{ data.id }}</p>
    <div class="pn-sheet-actions">
      <button pnButton size="lg" block (click)="ref.close()">Save</button>
    </div>`,
})
class SheetContent {
  readonly data = inject(PN_SHEET_DATA) as { id: number };
  readonly ref = inject(PnSheetRef);
}

@Component({
  selector: 'pn-story-sheet-opener',
  imports: [PnButton],
  template: `<button pnButton variant="tinted" (click)="open()">Open with PnSheet.open()</button>`,
})
class SheetOpener {
  private readonly sheet = inject(PnSheet);
  open(): void {
    this.sheet.open(SheetContent, { id: 7 }, { title: 'Edit booking' });
  }
}

/** Presented, by `open` and by the service. Not part of the screenshot suite – it needs a click. */
export const Playground: Story = {
  tags: ['skip-visual'],
  decorators: [moduleMetadata({ imports: [SheetOpener] })],
  render: () => ({
    props: { open: false },
    template: `<button pnButton variant="tinted" (click)="open = true">Open</button>
      <pn-story-sheet-opener />
      <pn-sheet title="Edit booking" [open]="open" (closed)="open = false">
        <p class="t-body">Swipe the grabber, tap outside or press Escape.</p>
        <button pnActions pnButton size="lg" block (click)="open = false">Save</button>
      </pn-sheet>`,
  }),
};
