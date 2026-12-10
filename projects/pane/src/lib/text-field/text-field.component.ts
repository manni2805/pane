import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  forwardRef,
  input,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import type { IconName } from '../../icons/pane-icons';
import { PnTextControl } from '../field/field-control';
import { PnFieldHint } from '../field/field-hint.component';
import { PnIcon } from '../icon/icon.component';

/**
 * Pane `TextField`: `<pn-text-field label="Name" hint="As on the card" [(value)]="name" />` or with a form
 * control. Renders the native `<input>`; the attributes it needs (`type`, `placeholder`, `autocomplete`,
 * `inputmode` …) are inputs with the native names. The value is always the text of the input.
 * Markup and classes as `TextField` of the reference (pn-field-label, pn-field, pn-field-hint). `prefix` and `suffix`
 * put a short text such as the currency sign into the field (pn-field-affix). `describedBy` adds the ids of
 * elements of the app to the description of the input.
 */
@Component({
  selector: 'pn-text-field',
  standalone: true,
  imports: [PnIcon, PnFieldHint],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PnTextField), multi: true },
  ],
  template: `@if (label()) {
      <label class="pn-field-label" [attr.for]="controlId()">{{ label() }}</label>
    }
    <div class="pn-field" [class.pn-field-error]="!!error()">
      <ng-content select="[pnIcon]">
        @if (icon()) {
          <pn-icon [name]="icon()!" [size]="18" />
        }
      </ng-content>
      @if (prefix()) {
        <span class="pn-field-affix" aria-hidden="true" [id]="prefixId()" (click)="focus()">{{
          prefix()
        }}</span>
      }
      <input
        #control
        [attr.id]="controlId()"
        [attr.name]="name() ?? null"
        [attr.type]="type() ?? null"
        [attr.inputmode]="inputmode() ?? null"
        [attr.placeholder]="placeholder() ?? null"
        [attr.autocomplete]="autocomplete() ?? null"
        [attr.enterkeyhint]="enterkeyhint() ?? null"
        [attr.minlength]="minlength() ?? null"
        [attr.maxlength]="maxlength() ?? null"
        [readOnly]="readonly()"
        [attr.pattern]="pattern() ?? null"
        [attr.min]="min() ?? null"
        [attr.max]="max() ?? null"
        [attr.step]="step() ?? null"
        [required]="required()"
        [disabled]="isDisabled()"
        [attr.aria-label]="ariaLabel() || null"
        [attr.aria-invalid]="error() ? 'true' : null"
        [attr.aria-describedby]="descriptionIds()"
        (input)="typed()"
        (blur)="onTouched()"
      />
      @if (suffix()) {
        <span class="pn-field-affix" aria-hidden="true" [id]="suffixId()" (click)="focus()">{{
          suffix()
        }}</span>
      }
    </div>
    @if (error() || hint()) {
      <div pnFieldHint [id]="hintId()" [hint]="hint()" [error]="error()"></div>
    }`,
})
export class PnTextField extends PnTextControl {
  readonly label = input<string>();
  readonly hint = input<string>();
  /** Replaces the hint and marks the control as invalid; says what to do. */
  readonly error = input<string>();
  /** A built-in `IconName` or an app icon from `PN_ICONS`; a custom svg goes into the `pnIcon` slot. */
  readonly icon = input<IconName | (string & {})>();
  /** Native input type; for dates and search use `pn-date-field` and `pn-search-field`. */
  readonly type = input<'text' | 'email' | 'password' | 'tel' | 'url' | 'number'>();
  readonly inputmode = input<string>();
  readonly pattern = input<string>();
  readonly min = input<number | string>();
  readonly max = input<number | string>();
  readonly step = input<number | string>();
  /**
   * Short text before the value inside the field, e.g. `€` for an English amount (“€12.50”). Read out once, as the
   * start of the description; the value stays the text of the input.
   */
  readonly prefix = input<string>();
  /** Short text after the value inside the field, e.g. `€` for a German amount (“12,50 €”). */
  readonly suffix = input<string>();
  /**
   * Ids of further elements that describe the field, separated by spaces, e.g. a checklist of password rules
   * (spec 3.19.0). They follow the field's own description (prefix, suffix, hint or error) in `aria-describedby`.
   */
  readonly describedBy = input<string>();

  protected readonly prefixId = computed(() => `${this.controlId()}-prefix`);
  protected readonly suffixId = computed(() => `${this.controlId()}-suffix`);
  /** The signs are hidden from reading in sequence and described instead, so they are announced exactly once. */
  protected readonly descriptionIds = computed(
    () =>
      [
        this.prefix() && this.prefixId(),
        this.suffix() && this.suffixId(),
        (this.error() || this.hint()) && this.hintId(),
        ...(this.describedBy()?.split(/\s+/) ?? []),
      ]
        .filter(Boolean)
        .join(' ') || null,
  );
}
