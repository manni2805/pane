import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface PnSegmentedOption {
  value: string;
  label: string;
}

/**
 * Pane `Segmented` with two-way binding: `<pn-segmented [options]="o" [(value)]="type" label="Type" />`
 * and as a form field (`formControlName`). Keyboard like a radio group: arrows change, Tab moves out.
 * Markup as `Segmented` in components/bundle.js (pn-seg, pn-seg-item, aria-checked). The sliding glass thumb
 * (pn-slide, pn-seg-thumb, dragging with a finger) comes in a second stage; until then aria-checked marks the selection.
 */
@Component({
  selector: 'pn-segmented',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PnSegmented), multi: true },
  ],
  host: { class: 'pn-seg', role: 'radiogroup', '[attr.aria-label]': 'label() || null' },
  template: ` @for (o of options(); track o.value) {
    <button
      type="button"
      role="radio"
      class="pn-seg-item"
      [attr.aria-checked]="o.value === value()"
      [attr.tabindex]="o.value === value() ? 0 : -1"
      [disabled]="isDisabled()"
      (click)="pick(o.value)"
      (keydown)="key($event)"
    >
      {{ o.label }}
    </button>
  }`,
})
export class PnSegmented implements ControlValueAccessor {
  readonly options = input.required<PnSegmentedOption[]>();
  readonly label = input<string>();
  readonly value = model<string>();
  protected readonly isDisabled = signal(false);
  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  protected pick(v: string): void {
    this.value.set(v);
    this.onChange(v);
    this.onTouched();
  }
  protected key(e: KeyboardEvent): void {
    const dir =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0;
    if (!dir) return;
    e.preventDefault();
    const os = this.options();
    const i = Math.max(
      0,
      os.findIndex((o) => o.value === this.value()),
    );
    const next = os[(i + dir + os.length) % os.length];
    if (!next) return;
    this.pick(next.value);
    (
      (e.currentTarget as HTMLElement).parentElement?.children[os.indexOf(next)] as
        HTMLElement | undefined
    )?.focus();
  }
  writeValue(v: string): void {
    this.value.set(v);
  }
  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(d: boolean): void {
    this.isDisabled.set(d);
  }
}
