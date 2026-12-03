import { NgTemplateOutlet } from '@angular/common';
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
  untracked,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';

let groups = 0;

/**
 * Pane `Rating`. Display of an average: `<pn-rating [value]="4.6" showValue [count]="128" />`.
 * Input from 1 to `max`: `<pn-rating [(value)]="stars" />`, `(valueChange)` or a form control. As in React, where
 * `onChange` makes the difference, it is an input as soon as somebody listens to the value.
 * The input is a group of native radios with one name: the browser handles the arrow keys. The form control becomes
 * touched when focus leaves the stars. Markup as `Rating` in components/bundle.js (pn-rating, pn-rate, pn-star).
 */
@Component({
  selector: 'pn-rating',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PnRating), multi: true }],
  host: {
    class: 'pn-rating',
    '[class.pn-rating-input]': 'isInput()',
    '[attr.role]': "isInput() ? 'radiogroup' : 'img'",
    '[attr.aria-label]': 'hostLabel()',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '(focusout)': 'blurred($event)',
  },
  // The `checked` attribute follows the value, because a reset button makes the browser go back to it.
  template: `<ng-template #star let-fill>
      <span class="pn-star">
        <svg
          class="pn-star-empty"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path [attr.d]="path" />
        </svg>
        @if (fill > 0) {
          <span class="pn-star-clip" [style.width.%]="fill * 100">
            <svg
              class="pn-star-full"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path [attr.d]="path" />
            </svg>
          </span>
        }
      </span>
    </ng-template>
    @if (isInput()) {
      @for (n of stars(); track n) {
        <label class="pn-rate">
          <input
            type="radio"
            [attr.name]="groupName()"
            [value]="n"
            [attr.aria-label]="i18n.texts().stars(n)"
            [attr.checked]="n === current() ? '' : null"
            [checked]="n === current()"
            [disabled]="isDisabled()"
            (change)="pick(n)"
          />
          <ng-container
            [ngTemplateOutlet]="star"
            [ngTemplateOutletContext]="{ $implicit: n <= current() ? 1 : 0 }"
          />
        </label>
      }
    } @else {
      <span class="pn-rating-stars">
        @for (n of stars(); track n) {
          <ng-container
            [ngTemplateOutlet]="star"
            [ngTemplateOutletContext]="{ $implicit: fillOf(n) }"
          />
        }
      </span>
      @if (showValue()) {
        <span class="pn-rating-value" aria-hidden="true">{{ valueText() }}</span>
      }
      @if (count() !== undefined) {
        <span class="pn-rating-count" aria-hidden="true">({{ countText() }})</span>
      }
    }`,
})
export class PnRating implements ControlValueAccessor {
  readonly value = model<number>();
  readonly max = input(5, { transform: numberAttribute });
  /** Display: the number next to the stars. */
  readonly showValue = input(false, { transform: booleanAttribute });
  /** Display: number of ratings in brackets. */
  readonly count = input<number | undefined, unknown>(undefined, {
    transform: (v) => (v === undefined || v === null ? undefined : numberAttribute(v)),
  });
  /** Accessible name instead of “4.6 of 5 stars” (display) or “Rating” (input). */
  readonly label = input<string>();
  /** Name of the native radios; every rating gets one of its own by default. */
  readonly name = input<string>();

  protected readonly i18n = inject(PnI18n);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly path = PN_ICON_PATHS.star;
  private readonly ownName = `pn-rating-${++groups}`;
  protected readonly groupName = computed(() => this.name() || this.ownName);
  protected readonly isInput = signal(false);
  protected readonly isDisabled = signal(false);
  protected readonly current = computed(() => this.value() ?? 0);
  protected readonly stars = computed(() => Array.from({ length: this.max() }, (_, i) => i + 1));
  protected readonly valueText = computed(() =>
    new Intl.NumberFormat(this.i18n.locale(), { maximumFractionDigits: 1 }).format(this.current()),
  );
  protected readonly countText = computed(() =>
    new Intl.NumberFormat(this.i18n.locale()).format(this.count() ?? 0),
  );
  protected readonly hostLabel = computed(() => {
    const texts = this.i18n.texts();
    return (
      this.label() || (this.isInput() ? texts.rating : texts.ratingOf(this.valueText(), this.max()))
    );
  });
  private onChange: (v: number) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    // `[(value)]` and `(valueChange)` subscribe to the model before the first render of this component. The
    // specification has no input for the mode, so the subscription decides, like `onChange` in React.
    const subscribe = this.value.subscribe.bind(this.value);
    this.value.subscribe = (listener) => {
      untracked(() => this.isInput.set(true));
      return subscribe(listener);
    };
  }

  /** Display: how much of the n-th star is filled, from 0 to 1. */
  protected fillOf(n: number): number {
    return Math.max(0, Math.min(1, this.current() - n + 1));
  }
  protected pick(n: number): void {
    this.value.set(n);
    this.onChange(n);
    // The browser has moved the selection by itself. The bindings do not notice that when the app takes the
    // change back at once.
    this.host.querySelectorAll('input').forEach((radio) => {
      radio.checked = Number(radio.value) === this.current();
    });
  }
  protected blurred(e: FocusEvent): void {
    if (!this.host.contains(e.relatedTarget as Node | null)) this.onTouched();
  }
  /** `null` (e.g. after `reset()` of a nullable control) is no rating. */
  writeValue(v: number | null): void {
    this.value.set(v ?? undefined);
  }
  registerOnChange(fn: (v: number) => void): void {
    this.onChange = fn;
    this.isInput.set(true);
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(d: boolean): void {
    this.isDisabled.set(d);
  }
}
