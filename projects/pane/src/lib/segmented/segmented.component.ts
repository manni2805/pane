import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  forwardRef,
  inject,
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
 * Exactly one option is in the tab order: the selected one, or the first one while nothing is selected.
 * The form control becomes touched when focus leaves the group. A disabled control dims the whole group
 * (pn-seg-disabled, 40 % opacity like every disabled control) and sets aria-disabled.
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
  host: {
    class: 'pn-seg',
    role: 'radiogroup',
    '[attr.aria-label]': 'label() || null',
    '[class.pn-seg-disabled]': 'isDisabled()',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '(focusout)': 'blurred($event)',
  },
  template: ` @for (o of options(); track o.value) {
    <button
      type="button"
      role="radio"
      class="pn-seg-item"
      [attr.aria-checked]="o.value === value()"
      [attr.tabindex]="o.value === focusable() ? 0 : -1"
      [disabled]="isDisabled()"
      (click)="pick(o.value)"
      (keydown)="key($event)"
    >
      <span class="pn-seg-label">{{ o.label }}</span>
    </button>
  }`,
})
export class PnSegmented implements ControlValueAccessor {
  readonly options = input.required<PnSegmentedOption[]>();
  readonly label = input<string>();
  readonly value = model<string>();
  protected readonly isDisabled = signal(false);
  /** The option in the tab order: the selected one, otherwise the first. */
  protected readonly focusable = computed(() => {
    const os = this.options();
    const v = this.value();
    return os.some((o) => o.value === v) ? v : os[0]?.value;
  });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  protected pick(v: string): void {
    if (v === this.value()) return; // like a native radio: selecting the selected option changes nothing
    this.value.set(v);
    this.onChange(v);
  }
  protected blurred(e: FocusEvent): void {
    if (!this.host.nativeElement.contains(e.relatedTarget as Node | null)) this.onTouched();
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
    // Move from the focused option, which is also right while nothing is selected.
    const items = Array.from(this.host.nativeElement.querySelectorAll('.pn-seg-item'));
    const i = Math.max(0, items.indexOf(e.currentTarget as Element));
    const next = os[(i + dir + os.length) % os.length];
    if (!next) return;
    this.pick(next.value);
    (items[os.indexOf(next)] as HTMLElement | undefined)?.focus();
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
    this.isDisabled.set(d);
  }
}
