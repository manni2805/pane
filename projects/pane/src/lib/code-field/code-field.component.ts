import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  forwardRef,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { PnFieldAlert, PnFieldControl } from '@manni2805/pane/internal/field';
import { numberOr } from '@manni2805/pane/internal/util';
import { PnTextField } from '@manni2805/pane/text-field';

const DIGIT = /[0-9\u0660-\u0669\u06f0-\u06f9\uff10-\uff19]/g;

/** The digits of a text as 0–9. Arabic, Persian and full-width digits have their value in the last four bits too. */
const digits = (text: string) =>
  (text.match(DIGIT) ?? []).map((digit) => digit.charCodeAt(0) & 15).join('');

/**
 * An input method is at work. Safari confirms its text by deleting and inserting it again, the latter without
 * `isComposing`; neither step is a value of its own.
 */
const composing = (event: InputEvent) =>
  event.isComposing ||
  event.inputType === 'deleteCompositionText' ||
  event.inputType === 'insertFromComposition';

/**
 * Pane `CodeField` (spec 3.22.0): `<pn-code-field label="Code from the app" [(value)]="code"
 * (completed)="submit()" />` or with a form control. One native input for a one-time code, so pasting, password managers,
 * the code suggestion of the phone and screen readers work. It is a `pn-text-field` that lets only digits through, up
 * to `length`: a digit too many is refused, a pasted complete code replaces everything. The value is a string.
 * `completed` reports the code when the user enters the last digit – keep a visible button all the same. An error that
 * appears while the field has the focus is also announced.
 */
@Component({
  selector: 'pn-code-field',
  standalone: true,
  imports: [PnFieldAlert, PnTextField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PnCodeField), multi: true },
  ],
  host: {
    class: 'pn-code-field',
    '(beforeinput)': 'admit($event)',
    '(compositionend)': 'composed($event)',
  },
  template: `<pn-text-field
      type="text"
      inputmode="numeric"
      [autocomplete]="autocomplete() ?? 'one-time-code'"
      [id]="controlId()"
      [name]="name()"
      [label]="label()"
      [aria-label]="ariaLabel()"
      [hint]="hint()"
      [error]="error()"
      [enterkeyhint]="enterkeyhint()"
      [required]="required()"
      [disabled]="isDisabled()"
      [value]="value()"
      (input)="entered()"
      (focusout)="onTouched()"
    />
    <span pnFieldAlert [controlId]="controlId()" [error]="error()"></span>`,
})
export class PnCodeField extends PnFieldControl {
  readonly label = input.required<string>();
  /** The digits entered so far, as text: leading zeros count. */
  readonly value = model('');
  /** Number of digits of a complete code. */
  readonly length = input(6, { transform: numberOr(6) });
  readonly hint = input<string>();
  /** Replaces the hint and marks the control as invalid; says what to do. */
  readonly error = input<string>();
  readonly enterkeyhint = input<string>();
  /** The complete code, when the user enters its last digit; not for a value set by the app. */
  readonly completed = output<string>();

  private readonly field = viewChild(PnTextField);
  private readonly injector = inject(Injector);

  constructor() {
    super();
    // In the capture phase, before the text field reads the input: a value with other characters never gets further.
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.addEventListener(
      'input',
      (event) => this.clean(event as InputEvent),
      { capture: true },
    );
  }

  override focus(options?: FocusOptions): void {
    this.field()?.focus(options);
  }

  writeValue(value: unknown): void {
    const code = value == null ? '' : String(value);
    this.value.set(code);
    this.field()?.writeValue(code); // the input has it at once, as in the other fields
  }

  /**
   * Digits that do not fit never push others out: that would be a wrong code, and `completed` would report it. A
   * complete code replaces everything, anything shorter is refused before it changes the value, the caret or the undo
   * history.
   */
  protected admit(event: InputEvent): void {
    // Deleting and undoing have no data. An input method cannot be refused; composed() follows.
    if (!event.data || composing(event)) return;
    const input = event.target as HTMLInputElement;
    const added = digits(event.data);
    // A drop goes to the pointer, not into the selection.
    const replaced =
      event.inputType === 'insertFromDrop'
        ? ''
        : input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0);
    const kept = digits(input.value).length - digits(replaced).length;
    if (kept + added.length <= this.length()) return;
    event.preventDefault();
    if (added.length < this.length()) return;
    this.show(input, added.slice(0, this.length()), this.length());
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  /** Leaves only digits, at most `length`, and the caret behind the same digit. */
  private clean(event: InputEvent): void {
    const input = event.target as HTMLInputElement;
    const code = digits(input.value).slice(0, this.length());
    if (code === input.value && event.inputType !== 'deleteCompositionText') return;
    // Changing the text now would break off an input method; composed() comes when it has finished.
    if (composing(event)) {
      event.stopPropagation();
      return;
    }
    this.show(input, code, this.caret(input));
  }

  /** The input method has finished: takes back what does not fit, as admit() does, and cleans the rest. */
  protected composed(event: Event): void {
    const input = event.target as HTMLInputElement;
    const added = digits(input.value).length - this.value().length;
    if (digits(input.value).length > this.length()) {
      this.show(input, this.value(), Math.max(0, this.caret(input) - added));
    }
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  /** The number of digits before the caret. */
  private caret(input: HTMLInputElement): number {
    return digits(input.value.slice(0, input.selectionStart ?? undefined)).length;
  }

  private show(input: HTMLInputElement, code: string, caret: number): void {
    input.value = code;
    // Safari moves the focus to an input whose selection is set (the browser may fill in the code without focus).
    if (input.matches(':focus')) input.setSelectionRange(caret, caret);
  }

  protected entered(): void {
    const code = this.field()?.value() ?? '';
    if (code === this.value()) return;
    this.value.set(code);
    this.onChange(code);
    if (code.length !== this.length()) return;
    // After the render: an app that empties the field at once would otherwise set the value the bindings still have.
    afterNextRender(() => this.completed.emit(code), { injector: this.injector });
  }
}
