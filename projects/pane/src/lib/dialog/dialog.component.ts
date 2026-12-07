import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  output,
} from '@angular/core';
import { PnHideEmpty } from '../overlay/hide-empty.directive';
import { PnLayer } from '../overlay/layer.component';
import { PnModal } from '../overlay/modal.directive';
import { openAttribute } from '../overlay/open-attribute';
import { presence } from '../overlay/presence';
import { glassClass } from '../util/glass';

export interface PnDialogAction {
  label: string;
  onClick?: () => void;
  kind?: 'default' | 'primary' | 'destructive';
}

let nextId = 0;

/**
 * Pane `Dialog`: `<pn-dialog title="Delete appointment?" [actions]="actions" [open]="open()" (closed)="open.set(false)">`.
 * At most two actions, the safe one first: it gets the focus. With `open` it presents itself over a scrim; a tap
 * outside deliberately does not close it, Escape emits `closed`. Without `open` it renders in place.
 */
@Component({
  selector: 'pn-dialog',
  standalone: true,
  imports: [NgTemplateOutlet, PnHideEmpty, PnLayer, PnModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // A static `title` would otherwise stay on the host as a native tooltip.
  host: { '[attr.title]': 'null' },
  template: `<ng-template #content>
      <div
        tabindex="-1"
        role="alertdialog"
        aria-modal="true"
        [attr.aria-labelledby]="id + '-title'"
        [attr.aria-describedby]="text.empty() ? null : id + '-text'"
        [class]="classes"
        [pnModal]="presented() ? phase() : undefined"
        [autoFocus]="autoFocus()"
        first=".pn-dialog-action"
        (dismiss)="closed.emit()"
      >
        <h2 class="pn-dialog-title" [id]="id + '-title'">
          {{ title() }}<ng-content select="[pnTitle]" />
        </h2>
        <div class="pn-dialog-text" [id]="id + '-text'" pnHideEmpty #text="pnHideEmpty">
          <ng-content />
        </div>
        <div class="pn-dialog-actions">
          @for (action of actions(); track $index) {
            <button type="button" [class]="actionClass(action)" (click)="action.onClick?.()">
              {{ action.label }}
            </button>
          }
        </div>
      </div>
    </ng-template>
    @if (!presented()) {
      <ng-container [ngTemplateOutlet]="content" />
    } @else if (phase() !== 'out') {
      <div pnLayer="dialog" [phase]="phase()">
        <ng-container [ngTemplateOutlet]="content" />
      </div>
    }`,
})
export class PnDialogComponent {
  /** The question, as plain text; rich content goes into the `pnTitle` slot. */
  readonly title = input<string>();
  readonly actions = input.required<PnDialogAction[]>();
  readonly open = input<boolean | undefined, unknown>(undefined, { transform: openAttribute });
  /** Off for previews: the focus stays where it is. */
  readonly autoFocus = input(true, { transform: booleanAttribute });
  readonly closed = output();

  protected readonly id = `pn-dialog-${++nextId}`;
  protected readonly classes = `pn-dialog ${glassClass('thick')} pn-float`;
  protected readonly presented = computed(() => this.open() !== undefined);
  protected readonly phase = presence(() => !!this.open());

  protected actionClass({ kind = 'default' }: PnDialogAction): string {
    return kind === 'default' ? 'pn-dialog-action' : `pn-dialog-action pn-dialog-action-${kind}`;
  }
}
