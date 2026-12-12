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
  numberAttribute,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { PnI18n } from '@manni2805/pane/core';
import { PnIcon } from '@manni2805/pane/icon';

/**
 * Pane `Stepper` for small, exact quantities: `<pn-stepper label="Tickets" [(value)]="n" [max]="8" />` and as a form
 * field. Without a value (also after a form reset to `null`) it shows `min`. The key at the edge of the range is
 * disabled, not hidden; every change is announced. Numbers follow the language unless `format` is set.
 * Markup as `Stepper` in components/bundle.js (pn-stepper, pn-stepper-btn, pn-stepper-value).
 */
@Component({
  selector: 'pn-stepper',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PnStepper), multi: true },
  ],
  host: {
    class: 'pn-stepper',
    role: 'group',
    '[attr.aria-label]': 'label()',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '(focusout)': 'blurred($event)',
  },
  // `textContent` instead of an interpolation: a form reset replaces the text node of an <output>, and Angular would
  // keep writing into the old one.
  template: `<button
      type="button"
      class="pn-stepper-btn"
      [attr.aria-label]="decrementLabel() || i18n.texts().less"
      [disabled]="isDisabled() || current() <= min()"
      (click)="move(-1)"
    >
      <pn-icon name="minus" [size]="18" />
    </button>
    <output class="pn-stepper-value" aria-live="polite" [textContent]="text()"></output>
    <button
      type="button"
      class="pn-stepper-btn"
      [attr.aria-label]="incrementLabel() || i18n.texts().more"
      [disabled]="isDisabled() || current() >= max()"
      (click)="move(1)"
    >
      <pn-icon name="plus" [size]="18" />
    </button>`,
})
export class PnStepper implements ControlValueAccessor {
  readonly value = model<number>();
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(99, { transform: numberAttribute });
  readonly step = input(1, { transform: numberAttribute });
  readonly label = input.required<string>();
  /** Text for the value, e.g. `(v) => v + ' kg'`. */
  readonly format = input<(value: number) => string>();
  readonly decrementLabel = input<string>();
  readonly incrementLabel = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly i18n = inject(PnI18n);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly current = computed(() => this.value() ?? this.min());
  private readonly numbers = computed(
    () => new Intl.NumberFormat(this.i18n.locale(), { maximumFractionDigits: 12 }),
  );
  protected readonly text = computed(() => {
    const format = this.format();
    return format ? format(this.current()) : this.numbers().format(this.current());
  });
  private onChange: (v: number) => void = () => {};
  private onTouched: () => void = () => {};

  protected move(direction: 1 | -1): void {
    // 12 digits hide the binary noise of decimal steps (0.2 + 0.1).
    const next = Number((this.current() + direction * this.step()).toPrecision(12));
    const v = Math.min(this.max(), Math.max(this.min(), next));
    // Clicks can arrive before the key at the edge is rendered as disabled.
    if (v === this.current()) return;
    this.value.set(v);
    this.onChange(v);
  }
  protected blurred(e: FocusEvent): void {
    if (!this.host.contains(e.relatedTarget as Node | null)) this.onTouched();
  }
  writeValue(v: number | null): void {
    this.value.set(v ?? undefined);
  }
  registerOnChange(fn: (v: number) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(d: boolean): void {
    this.formDisabled.set(d);
  }
}
