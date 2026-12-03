import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { playOnce } from '../util/play-once';

/**
 * Pane `Switch` for settings that take effect immediately: `<pn-switch label="Notifications" [(checked)]="on" />`
 * and as a form field. `label` is the accessible name; a `ListRow` title next to it shows it.
 * The host is `display: contents`, so that, as in React, only the native `<button role="switch">` counts in the layout.
 * Markup as `Switch` in components/bundle.js; the knob flips once after a click (pn-switch-flip).
 */
@Component({
  selector: 'pn-switch',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PnSwitch), multi: true }],
  host: { style: 'display: contents' },
  template: `<button
    type="button"
    role="switch"
    class="pn-switch"
    [class.pn-switch-flip]="flip.active()"
    [attr.aria-checked]="checked()"
    [attr.aria-label]="label()"
    [disabled]="isDisabled()"
    (click)="toggle()"
    (blur)="onTouched()"
  >
    <span class="pn-switch-knob"></span>
  </button>`,
})
export class PnSwitch implements ControlValueAccessor {
  readonly checked = model(false);
  readonly label = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly flip = playOnce(520);
  private onChange: (v: boolean) => void = () => {};
  protected onTouched: () => void = () => {};

  protected toggle(): void {
    const on = !this.checked();
    this.flip.play();
    this.checked.set(on);
    this.onChange(on);
  }
  /** `null` (e.g. after `reset()` of a nullable control) is off. */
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
