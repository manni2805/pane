import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { PnSlidePick } from '@manni2805/pane/internal/slide';

export interface PnSegmentedOption {
  value: string;
  label: string;
  /** Language of the label, e.g. `de` for “Deutsch” in a language switch; set as `lang` on the option. */
  lang?: string;
}

/**
 * Pane `Segmented` with two-way binding: `<pn-segmented [options]="o" [(value)]="type" label="Type" />`
 * and as a form field (`formControlName`). Keyboard like a radio group: arrows, Home and End change, Tab moves out.
 * Exactly one option is in the tab order: the selected one, or the first one while nothing is selected.
 * The form control becomes touched when focus leaves the group. A disabled control dims the whole group
 * (pn-seg-disabled, 40 % opacity like every disabled control) and sets aria-disabled.
 * Markup as `Segmented` in components/bundle.js (pn-seg, pn-seg-item, aria-checked). The `accent-tint` thumb glides to
 * the selection; pressing and sliding along the group selects on release (PnSlidePick).
 */
@Component({
  selector: 'pn-segmented',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PnSegmented), multi: true },
  ],
  hostDirectives: [PnSlidePick],
  host: {
    class: 'pn-seg',
    role: 'radiogroup',
    '[attr.aria-label]': 'label() || null',
    '[class.pn-seg-disabled]': 'isDisabled()',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '(focusout)': 'blurred($event)',
  },
  template: `<span class="pn-slide-thumb pn-seg-thumb" aria-hidden="true"></span>
    @for (o of options(); track o.value; let i = $index) {
      <button
        type="button"
        role="radio"
        class="pn-seg-item"
        data-pn-slide
        [class.pn-slide-over]="slide.over() === i"
        [attr.aria-checked]="o.value === value()"
        [attr.lang]="o.lang || null"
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
  protected readonly slide = inject(PnSlidePick);
  private readonly index = computed(() =>
    this.options().findIndex((o) => o.value === this.value()),
  );
  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    this.slide.connect({
      index: this.index,
      pick: (i) => {
        const option = this.options()[i];
        if (!option) return;
        this.pick(option.value);
        // The focus stays on the pressed option; the arrow keys go on from the focus, so it moves along.
        const host = this.host.nativeElement;
        if (host.contains(host.ownerDocument.activeElement)) {
          host.querySelectorAll<HTMLElement>('.pn-seg-item')[i]?.focus();
        }
      },
      disabled: this.isDisabled,
    });
    afterRenderEffect(() => {
      this.options();
      this.index();
      this.slide.place();
    });
  }

  protected pick(v: string): void {
    if (v === this.value()) return; // like a native radio: selecting the selected option changes nothing
    this.value.set(v);
    this.onChange(v);
  }
  protected blurred(e: FocusEvent): void {
    if (!this.host.nativeElement.contains(e.relatedTarget as Node | null)) this.onTouched();
  }
  protected key(e: KeyboardEvent): void {
    if (e.altKey || e.ctrlKey || e.metaKey) return; // a shortcut of the browser, e.g. Alt+Left to go back
    const os = this.options();
    // Move from the focused option, which is also right while nothing is selected.
    const items = Array.from(this.host.nativeElement.querySelectorAll('.pn-seg-item'));
    const i = Math.max(0, items.indexOf(e.currentTarget as Element));
    const target: Record<string, number> = {
      ArrowRight: i + 1,
      ArrowDown: i + 1,
      ArrowLeft: i - 1,
      ArrowUp: i - 1,
      Home: 0,
      End: os.length - 1,
    };
    const to = target[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = os[(to + os.length) % os.length];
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
