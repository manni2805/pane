import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  forwardRef,
  input,
  numberAttribute,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { PnTextControl } from '../field/field-control';
import { PnFieldHint } from '../field/field-hint.component';

/**
 * Pane `TextArea`: `<pn-text-area label="Note" hint="At most 280 characters." [(value)]="note" />` or with a
 * form control. Starts with three lines (`rows`) and can be dragged taller.
 * Markup and classes as `TextArea` of the reference (pn-field pn-field-area).
 */
@Component({
  selector: 'pn-text-area',
  standalone: true,
  imports: [PnFieldHint],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PnTextArea), multi: true },
  ],
  // The reference wraps the field in a <div>; the host takes its place. [hidden] keeps working.
  styles: 'pn-text-area:where(:not([hidden])) { display: block; }',
  template: `@if (label()) {
      <label class="pn-field-label" [attr.for]="controlId()">{{ label() }}</label>
    }
    <div class="pn-field pn-field-area" [class.pn-field-error]="!!error()">
      <textarea
        #control
        [attr.id]="controlId()"
        [attr.name]="name() ?? null"
        [attr.rows]="rows()"
        [attr.placeholder]="placeholder() ?? null"
        [attr.autocomplete]="autocomplete() ?? null"
        [attr.enterkeyhint]="enterkeyhint() ?? null"
        [attr.minlength]="minlength() ?? null"
        [attr.maxlength]="maxlength() ?? null"
        [readOnly]="readonly()"
        [required]="required()"
        [disabled]="isDisabled()"
        [attr.aria-label]="ariaLabel() || null"
        [attr.aria-invalid]="error() ? 'true' : null"
        [attr.aria-describedby]="error() || hint() ? hintId() : null"
        (input)="typed()"
        (blur)="onTouched()"
      ></textarea>
    </div>
    @if (error() || hint()) {
      <div pnFieldHint [id]="hintId()" [hint]="hint()" [error]="error()"></div>
    }`,
})
export class PnTextArea extends PnTextControl {
  readonly label = input<string>();
  readonly hint = input<string>();
  /** Replaces the hint and marks the control as invalid; says what to do. */
  readonly error = input<string>();
  readonly rows = input(3, { transform: numberAttribute });
}
