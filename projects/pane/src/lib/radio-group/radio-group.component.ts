import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface PnRadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

let groups = 0;

/**
 * Pane `RadioGroup` for exactly one of two to six options below each other:
 * `<pn-radio-group [options]="o" [(value)]="delivery" label="Delivery" />` and as a form field.
 * Native radios that share one name: the browser moves the selection with the arrow keys and keeps one tab stop.
 * The form control becomes touched when focus leaves the group.
 * Markup as `RadioGroup` in components/bundle.js (pn-radio-group, pn-check, pn-radio-box).
 */
@Component({
  selector: 'pn-radio-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PnRadioGroup), multi: true },
  ],
  host: {
    class: 'pn-radio-group',
    role: 'radiogroup',
    '[attr.aria-label]': 'label()',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '(focusout)': 'blurred($event)',
  },
  // The `checked` attribute follows the value, because a reset button makes the browser go back to it.
  template: `@for (o of options(); track o.value) {
    <label class="pn-check" [class.pn-check-disabled]="isDisabled() || o.disabled">
      <input
        type="radio"
        class="pn-check-input"
        [attr.name]="groupName()"
        [value]="o.value"
        [attr.checked]="o.value === value() ? '' : null"
        [checked]="o.value === value()"
        [disabled]="isDisabled() || !!o.disabled"
        (change)="pick(o.value)"
      />
      <span class="pn-radio-box" aria-hidden="true"></span>
      <span class="pn-check-label">{{ o.label }}</span>
    </label>
  }`,
})
export class PnRadioGroup implements ControlValueAccessor {
  readonly options = input.required<PnRadioOption[]>();
  readonly value = model<string>();
  readonly label = input.required<string>();
  /** Name of the native radios; every group gets one of its own by default. */
  readonly name = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly ownName = `pn-radio-${++groups}`;
  protected readonly groupName = computed(() => this.name() || this.ownName);
  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  protected pick(v: string): void {
    this.value.set(v);
    this.onChange(v);
    // The browser has moved the dot by itself. The bindings do not notice that when the app takes the
    // change back at once.
    this.host.querySelectorAll('input').forEach((radio) => {
      radio.checked = radio.value === this.value();
    });
  }
  protected blurred(e: FocusEvent): void {
    if (!this.host.contains(e.relatedTarget as Node | null)) this.onTouched();
  }
  /** `null` (e.g. after `reset()` of a nullable control) selects nothing. */
  writeValue(v: string | null): void {
    this.value.set(v ?? undefined);
  }
  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(d: boolean): void {
    this.formDisabled.set(d);
  }
}
