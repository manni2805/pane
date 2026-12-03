import {
  Directive,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import type { ControlValueAccessor } from '@angular/forms';
import { fieldId } from './field-id';

type NativeControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/**
 * Internal base of every field that wraps a native control (`#control` in the template): id, name, states,
 * focus and the form connection. `id` and `aria-label` belong to the native control, so the host drops them.
 */
@Directive({ host: { '[attr.id]': 'null', '[attr.aria-label]': 'null' } })
export abstract class PnFieldControl implements ControlValueAccessor {
  /** Id of the native control; generated when not set. */
  readonly id = input<string>();
  readonly name = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** Accessible name for the rare field without a visible label. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

  protected readonly control = viewChild<ElementRef<NativeControl>>('control');
  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  private readonly ownId = fieldId('pn-f');
  protected readonly controlId = computed(() => this.id() || this.ownId);
  protected readonly hintId = computed(() => `${this.controlId()}-hint`);
  protected onChange: (v: string) => void = () => {};
  protected onTouched: () => void = () => {};

  /** Moves the focus to the native control. */
  focus(options?: FocusOptions): void {
    this.control()?.nativeElement.focus(options);
  }
  abstract writeValue(v: string | null): void;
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

/** Internal base of the fields with typed text: the value and the native attributes they share. */
@Directive()
export abstract class PnTextControl extends PnFieldControl {
  readonly value = model('');
  readonly placeholder = input<string>();
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly autocomplete = input<string>();
  readonly enterkeyhint = input<string>();
  readonly minlength = input<number | string>();
  readonly maxlength = input<number | string>();

  constructor() {
    super();
    // Not a [value] binding: that would write a typed value back. While a date or number is unfinished the
    // browser reports '', and writing '' would delete what the user has typed so far.
    afterRenderEffect({ write: () => this.sync() });
  }

  /** Writes the value to the native control if it shows something else. */
  protected sync(): void {
    const el = this.control()?.nativeElement;
    const v = this.value() ?? '';
    if (el && el.value !== v) el.value = v;
  }

  protected typed(): void {
    const v = this.control()?.nativeElement.value ?? '';
    this.value.set(v);
    this.onChange(v);
  }
  /** `null` (e.g. after `reset()`) empties the field, including unfinished input the model never saw. */
  writeValue(v: string | number | null): void {
    const text = v === null || v === undefined ? '' : String(v);
    this.value.set(text);
    const el = this.control()?.nativeElement;
    if (el) el.value = text;
  }
}
