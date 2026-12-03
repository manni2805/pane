import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { PnIcon } from '../icon/icon.component';

/**
 * Pane `Checkbox`: `<pn-checkbox [(checked)]="news">Receive newsletter</pn-checkbox>` and as a form field.
 * The content is the visible label and part of the hit area; without content `label` names the checkbox.
 * `indeterminate` shows a dash and belongs to the app: a click changes only `checked`.
 * Markup as `Checkbox` in components/bundle.js: a native input under a drawn box (pn-check-input, pn-check-box).
 * The host is `display: contents`, so that the `<label>` is the item in the layout.
 */
@Component({
  selector: 'pn-checkbox',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PnCheckbox), multi: true },
  ],
  host: { style: 'display: contents' },
  // The fallback of <ng-content> exists only while nothing is projected; that is how the component knows.
  // The `checked` attribute follows the value, because a reset button makes the browser go back to it.
  template: `<label class="pn-check" [class.pn-check-disabled]="isDisabled()">
    <input
      #box
      type="checkbox"
      class="pn-check-input"
      [attr.name]="name()"
      [attr.value]="value()"
      [attr.aria-label]="noText() ? label() || null : null"
      [attr.checked]="checked() ? '' : null"
      [checked]="checked()"
      [indeterminate]="indeterminate()"
      [disabled]="isDisabled()"
      (change)="changed(box)"
      (blur)="onTouched()"
    />
    <span class="pn-check-box" aria-hidden="true">
      <pn-icon [name]="indeterminate() ? 'minus' : 'check'" [size]="16" [strokeWidth]="2.25" />
    </span>
    <span class="pn-check-label" [hidden]="noText()"
      ><ng-content><span #empty></span></ng-content
    ></span>
  </label>`,
})
export class PnCheckbox implements ControlValueAccessor {
  readonly checked = model(false);
  readonly indeterminate = input(false, { transform: booleanAttribute });
  /** Accessible name if no visible text sits next to the checkbox. */
  readonly label = input<string>();
  readonly name = input<string>();
  /** `value` attribute of the native checkbox for a plain form submit; it never changes by itself. */
  readonly value = model<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  private readonly empty = viewChild<ElementRef<HTMLElement>>('empty');
  protected readonly noText = computed(() => !!this.empty());
  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  private onChange: (v: boolean) => void = () => {};
  protected onTouched: () => void = () => {};

  protected changed(box: HTMLInputElement): void {
    this.checked.set(box.checked);
    this.onChange(box.checked);
    // The browser has changed both properties by itself. The bindings do not notice that, e.g. when the app
    // takes the change back at once.
    box.checked = this.checked();
    box.indeterminate = this.indeterminate();
  }
  /** `null` (e.g. after `reset()` of a nullable control) is unchecked. */
  writeValue(v: boolean | null): void {
    this.checked.set(!!v);
  }
  registerOnChange(fn: (v: boolean) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(d: boolean): void {
    this.formDisabled.set(d);
  }
}
