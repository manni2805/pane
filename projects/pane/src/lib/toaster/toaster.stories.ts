import { Component, inject } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { PnButton } from '../button/button.component';
import { PnToast } from '../toast/toast.service';
import { PnToaster } from './toaster.component';

const meta: Meta<PnToaster> = {
  title: 'Components/Toaster',
  component: PnToaster,
  parameters: {
    docs: {
      description: {
        component:
          'One `<pn-toaster />` per app shows the toasts of `PnToast.show(message, { tone, action, duration })`: one at a time, at the bottom, for 4 seconds (with an action 8). Above a TabBar set `bottom`.',
      },
    },
  },
};
export default meta;

@Component({
  selector: 'pn-story-toaster',
  imports: [PnToaster],
  styles: `
    p {
      margin: 0;
      color: var(--ink);
    }
  `,
  // The text appears together with the toast: the screenshot suite waits for visible content.
  template: `@if (toast.current()) {
      <p class="t-body">The toast sits at the bottom edge of the window.</p>
    }
    <pn-toaster [bottom]="48" />`,
})
class ToasterStory {
  readonly toast = inject(PnToast);
  constructor() {
    // Stays until it is dismissed, so that no timer runs.
    this.toast.show('Appointment deleted', {
      tone: 'success',
      action: { label: 'Undo' },
      duration: Infinity,
    });
  }
}

/** A toast with an action, 48 px above the bottom edge. */
export const Overview: StoryObj<PnToaster> = {
  decorators: [moduleMetadata({ imports: [ToasterStory] })],
  render: () => ({ template: `<pn-story-toaster />` }),
};

@Component({
  selector: 'pn-story-toaster-playground',
  imports: [PnButton, PnToaster],
  template: `<button pnButton variant="tinted" (click)="save()">Save</button>
    <button pnButton variant="tinted" (click)="remove()">Delete</button>
    <pn-toaster />`,
})
class ToasterPlayground {
  private readonly toast = inject(PnToast);
  save(): void {
    this.toast.show('Appointment saved', { tone: 'success' });
  }
  remove(): void {
    this.toast.show('Appointment deleted', {
      action: { label: 'Undo', onClick: () => this.toast.show('Appointment restored') },
    });
  }
}

/** Shows timed toasts. Not part of the screenshot suite – it needs a click. */
export const Playground: StoryObj<PnToaster> = {
  tags: ['skip-visual'],
  decorators: [moduleMetadata({ imports: [ToasterPlayground] })],
  render: () => ({ template: `<pn-story-toaster-playground />` }),
};
