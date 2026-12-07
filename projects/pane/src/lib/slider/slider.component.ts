import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  model,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Pane `Slider`: `<pn-slider label="Volume" [(value)]="v" valueText="70 percent" />` and as a form field.
 * A native range input: the browser handles dragging and the keyboard. Without a value (also after a form reset to
 * `null`) it stands at `min`. Show the current value with its unit next to it or above it.
 * Markup as `Slider` in components/bundle.js (pn-slider, filled up to `--pn-frac`). The host is `display: contents`,
 * so that the input takes the full width of the content.
 */
@Component({
  selector: 'pn-slider',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PnSlider), multi: true }],
  host: { style: 'display: contents' },
  // The `value` attribute follows the value: a reset button makes the browser go back to it, and server-rendered
  // HTML shows the handle in the right place (the effect below runs only in the browser).
  template: `<input
    #range
    type="range"
    class="pn-slider"
    [attr.min]="min()"
    [attr.max]="max()"
    [attr.step]="step()"
    [attr.value]="current()"
    [attr.aria-label]="label()"
    [attr.aria-valuetext]="valueText() || null"
    [style.--pn-frac]="frac()"
    [disabled]="isDisabled()"
    (input)="moved(range)"
    (blur)="onTouched()"
  />`,
})
export class PnSlider implements ControlValueAccessor {
  readonly value = model<number>();
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly step = input<number | undefined, unknown>(undefined, {
    transform: (v) => (v === undefined || v === null ? undefined : numberAttribute(v)),
  });
  readonly label = input.required<string>();
  /** The value in words for screen readers, e.g. “70 percent”. */
  readonly valueText = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  private readonly range = viewChild.required<ElementRef<HTMLInputElement>>('range');
  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly current = computed(() => this.value() ?? this.min());
  protected readonly frac = computed(() => {
    const [min, max] = [this.min(), this.max()];
    return max > min ? Math.min(1, Math.max(0, (this.current() - min) / (max - min))) : 0;
  });
  private onChange: (v: number) => void = () => {};
  protected onTouched: () => void = () => {};

  constructor() {
    // Not a binding: the browser clamps the value to the range and forgets the original, so it has to be
    // written again when only min, max or step changes.
    afterRenderEffect(() => {
      this.min();
      this.max();
      this.step();
      this.range().nativeElement.value = String(this.current());
    });
  }

  protected moved(range: HTMLInputElement): void {
    const v = Number(range.value);
    this.value.set(v);
    this.onChange(v);
    // The app may have taken the change back at once; the effect would not see that.
    range.value = String(this.current());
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
