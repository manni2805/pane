import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterEveryRender,
  computed,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { fieldId } from '@manni2805/pane/internal/field';
import { PnIcon } from '@manni2805/pane/icon';

/** Whether a slot shows something. Its text counts, so an empty bound element is no hint or error. */
function filled(slot: HTMLElement): boolean {
  return !!slot.textContent?.trim();
}

/**
 * Pane `FieldGroup`: visible label above controls that have none of their own:
 * `<pn-field-group label="Type" hint="…"><pn-segmented … /></pn-field-group>`.
 * The group is named by the label and described by the hint; an error replaces the hint in the same place.
 * Label, hint and error are text inputs or the slots `pnLabel`, `pnHint` and `pnError`; a slot wins.
 * Markup and classes as `FieldGroup` of the reference (pn-fieldgroup, pn-field-label, pn-field-hint).
 */
@Component({
  selector: 'pn-field-group',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'pn-fieldgroup',
    role: 'group',
    '[attr.id]': 'id() ?? null',
    '[attr.aria-labelledby]': "base() + '-label'",
    '[attr.aria-describedby]': "hasError() || hasHint() ? base() + '-hint' : null",
  },
  // The hint line always exists, because only rendered slots show whether they have content; without content
  // it is display: none, so it takes no part in the layout. The inner spans are display: contents for the same reason.
  template: `<div class="pn-field-label" [id]="base() + '-label'">
      <ng-content select="[pnLabel]">{{ label() }}</ng-content>
    </div>
    <ng-content />
    <div
      class="pn-field-hint"
      [class.pn-field-hint-error]="hasError()"
      [id]="base() + '-hint'"
      [style.display]="hasError() || hasHint() ? null : 'none'"
    >
      @if (hasError()) {
        <pn-icon name="alert" [size]="14" />
      }
      <span [style.display]="hasError() ? 'contents' : 'none'"
        ><span #errorSlot class="pn-fieldgroup-slot"><ng-content select="[pnError]" /></span
        >{{ errorFilled() ? '' : error() }}</span
      >
      <span [style.display]="hasError() ? 'none' : 'contents'"
        ><span #hintSlot class="pn-fieldgroup-slot"><ng-content select="[pnHint]" /></span
        >{{ hintFilled() ? '' : hint() }}</span
      >
    </div>`,
})
export class PnFieldGroup {
  readonly label = input<string>();
  readonly hint = input<string>();
  readonly error = input<string>();
  /** Base of the ids of label and hint, and the id of the group itself; generated when not set. */
  readonly id = input<string>();

  private readonly ownId = fieldId('pn-g');
  protected readonly base = computed(() => this.id() || this.ownId);
  private readonly errorSlot = viewChild.required<ElementRef<HTMLElement>>('errorSlot');
  private readonly hintSlot = viewChild.required<ElementRef<HTMLElement>>('hintSlot');
  protected readonly errorFilled = signal(false);
  protected readonly hintFilled = signal(false);
  protected readonly hasError = computed(() => this.errorFilled() || !!this.error());
  protected readonly hasHint = computed(() => this.hintFilled() || !!this.hint());

  constructor() {
    // A slot can fill and empty at any time (@if in the consumer), which no signal of this component reports.
    afterEveryRender({
      read: () => {
        this.errorFilled.set(filled(this.errorSlot().nativeElement));
        this.hintFilled.set(filled(this.hintSlot().nativeElement));
      },
    });
  }
}
