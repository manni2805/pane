import { Component, inject, signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnButton } from '../button/button.component';
import { PnDialogComponent, type PnDialogAction } from './dialog.component';
import { PnDialog } from './dialog.service';

const meta: Meta<PnDialogComponent> = {
  title: 'Components/Dialog',
  component: PnDialogComponent,
  parameters: {
    docs: {
      description: {
        component:
          'Confirmation for decisions that cannot be undone: `<pn-dialog title="Delete appointment?" [actions]="actions" [open]="open()" (closed)="open.set(false)">`. The safe action comes first and gets the focus; a tap outside does not close it. From code: `await PnDialog.confirm({ title, text, confirmLabel, cancelLabel, kind })`. Without `open` it renders in place (as here in the Overview).',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnDialogComponent>;

/** Rendered in place: destructive, primary without a text, and labels that stack. */
export const Overview: Story = {
  render: () => ({
    props: {
      remove: [
        { label: 'Cancel' },
        { label: 'Delete', kind: 'destructive' },
      ] satisfies PnDialogAction[],
      send: [{ label: 'Cancel' }, { label: 'Send', kind: 'primary' }] satisfies PnDialogAction[],
      long: [
        { label: 'Keep all bookings' },
        { label: 'Delete all bookings', kind: 'destructive' },
      ] satisfies PnDialogAction[],
    },
    styles: [`.ov { display: grid; gap: var(--space-6); }`],
    template: `<div class="ov">
      <pn-dialog title="Delete appointment?" [actions]="remove" [autoFocus]="false">
        The appointment is removed for everyone. This cannot be undone.
      </pn-dialog>
      <pn-dialog title="Send the invoice?" [actions]="send" [autoFocus]="false" />
      <pn-dialog title="Delete the account?" [actions]="long" [autoFocus]="false">
        All bookings of the account are deleted with it.
      </pn-dialog>
    </div>`,
  }),
};

@Component({
  selector: 'pn-story-dialog-opener',
  imports: [PnButton],
  template: `<button pnButton variant="tinted" (click)="ask()">Delete appointment</button>
    <p class="t-body" role="status">{{ answer() }}</p>`,
})
class DialogOpener {
  private readonly dialog = inject(PnDialog);
  readonly answer = signal('');
  async ask(): Promise<void> {
    const yes = await this.dialog.confirm({
      title: 'Delete appointment?',
      text: 'This cannot be undone.',
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      kind: 'destructive',
    });
    this.answer.set(yes ? 'Deleted' : 'Kept');
  }
}

/** Presented by `PnDialog.confirm()`. Not part of the screenshot suite – it needs a click. */
export const Playground: Story = {
  tags: ['skip-visual'],
  decorators: [moduleMetadata({ imports: [DialogOpener] })],
  render: () => ({ template: `<pn-story-dialog-opener />` }),
};
