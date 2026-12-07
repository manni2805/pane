import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  forwardRef,
  input,
  afterRenderEffect,
  computed,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import type { IconName } from '../../icons/pane-icons';
import { PnTextControl } from '../field/field-control';
import { PnFieldHint } from '../field/field-hint.component';
import { PnIcon } from '../icon/icon.component';

/**
 * Pane `DateField`: `<pn-date-field label="From" min="2026-01-01" [(value)]="from" />` or with a form control.
 * Opens the date picker of the device. `value`, `min` and `max` use the browser format (`2026-11-12`, `14:30`,
 * `2026-11-12T14:30`); the display follows the language of the device, not `<html lang>`.
 * Markup and classes as `DateField` of the reference (pn-field pn-field-date).
 */
@Component({
  selector: 'pn-date-field',
  standalone: true,
  imports: [PnIcon, PnFieldHint],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PnDateField), multi: true },
  ],
  // The reference wraps the field in a <div>; the host takes its place. [hidden] keeps working.
  styles: 'pn-date-field:where(:not([hidden])) { display: block; }',
  template: `@if (label()) {
      <label class="pn-field-label" [attr.for]="controlId()">{{ label() }}</label>
    }
    <div class="pn-field pn-field-date" [class.pn-field-error]="!!error()">
      <ng-content select="[pnIcon]"><pn-icon [name]="iconName()" [size]="18" /></ng-content>
      <input
        #control
        [attr.id]="controlId()"
        [attr.name]="name() ?? null"
        [attr.type]="nativeType()"
        [attr.min]="min() ?? null"
        [attr.max]="max() ?? null"
        [attr.step]="step() ?? null"
        [attr.autocomplete]="autocomplete() ?? null"
        [attr.enterkeyhint]="enterkeyhint() ?? null"
        [readOnly]="readonly()"
        [required]="required()"
        [disabled]="isDisabled()"
        [attr.aria-label]="ariaLabel() || null"
        [attr.aria-invalid]="error() ? 'true' : null"
        [attr.aria-describedby]="error() || hint() ? hintId() : null"
        (input)="typed()"
        (blur)="onTouched()"
      />
    </div>
    @if (error() || hint()) {
      <div pnFieldHint [id]="hintId()" [hint]="hint()" [error]="error()"></div>
    }`,
})
export class PnDateField extends PnTextControl {
  readonly mode = input<'date' | 'time' | 'datetime'>('date');
  readonly label = input<string>();
  readonly hint = input<string>();
  /** Replaces the hint and marks the control as invalid; says what to do. */
  readonly error = input<string>();
  /** Instead of the calendar or clock; a custom svg goes into the `pnIcon` slot. */
  readonly icon = input<IconName | (string & {})>();
  readonly min = input<number | string>();
  readonly max = input<number | string>();
  readonly step = input<number | string>();

  protected readonly nativeType = computed(() =>
    this.mode() === 'datetime' ? 'datetime-local' : this.mode(),
  );
  protected readonly iconName = computed(
    () => this.icon() || (this.mode() === 'time' ? 'clock' : 'calendar'),
  );

  constructor() {
    super();
    // Changing the native type drops a value of the other format: write it again when it fits.
    afterRenderEffect({
      write: () => {
        this.mode();
        this.sync();
      },
    });
  }
}
