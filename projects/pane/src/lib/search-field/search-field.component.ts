import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  forwardRef,
  input,
  booleanAttribute,
  computed,
  inject,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { PnTextControl } from '../field/field-control';
import { PnI18n } from '../i18n/pn-i18n';
import { PnIcon } from '../icon/icon.component';

/**
 * Pane `SearchField`: `<pn-search-field placeholder="Search bookings" [(value)]="query" />` or with a form
 * control. `glass` when it floats over content or maps. The placeholder says what is searched and names the
 * field; without one the built-in text “Search” is used.
 * Markup and classes as `SearchField` of the reference (pn-field pn-field-search pn-field-glass).
 */
@Component({
  selector: 'pn-search-field',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PnSearchField), multi: true },
  ],
  // The reference wraps the field in a <div>; the host takes its place. [hidden] keeps working.
  styles: 'pn-search-field:where(:not([hidden])) { display: block; }',
  template: `<label class="pn-field pn-field-search" [class.pn-field-glass]="glass()">
    <pn-icon name="search" [size]="18" />
    <input
      #control
      [attr.id]="controlId()"
      [attr.name]="name() ?? null"
      type="search"
      [attr.placeholder]="text()"
      [attr.autocomplete]="autocomplete() ?? null"
      [attr.enterkeyhint]="enterkeyhint() ?? null"
      [attr.minlength]="minlength() ?? null"
      [attr.maxlength]="maxlength() ?? null"
      [readOnly]="readonly()"
      [required]="required()"
      [disabled]="isDisabled()"
      [attr.aria-label]="ariaLabel() || text()"
      (input)="typed()"
      (blur)="onTouched()"
    />
  </label>`,
})
export class PnSearchField extends PnTextControl {
  readonly glass = input(false, { transform: booleanAttribute });
  private readonly i18n = inject(PnI18n);
  protected readonly text = computed(() => this.placeholder() || this.i18n.texts().search);
}
