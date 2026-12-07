import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  forwardRef,
  input,
  afterRenderEffect,
  computed,
  model,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import type { IconName } from '../../icons/pane-icons';
import { PnFieldControl } from '../field/field-control';
import { PnFieldHint } from '../field/field-hint.component';
import { PnIcon } from '../icon/icon.component';

export interface PnSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/**
 * Pane `Select`: `<pn-select label="Country" placeholder="Choose country" [options]="o" [(value)]="country" />`
 * or with a form control. A native `<select>`, so it opens the picker of the device. While the value matches no
 * option, the placeholder shows; without a placeholder the field stays empty instead of showing the first
 * option as if it were chosen.
 * Markup and classes as `Select` of the reference (pn-field pn-field-select, pn-placeholder).
 */
@Component({
  selector: 'pn-select',
  standalone: true,
  imports: [PnIcon, PnFieldHint],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PnSelect), multi: true }],
  // The reference wraps the field in a <div>; the host takes its place. [hidden] keeps working.
  styles: 'pn-select:where(:not([hidden])) { display: block; }',
  // `selected` on the placeholder makes it the option a native form reset returns to; the value wins otherwise.
  // The chevron lies beside the <select> and must not catch the pointer. components.css says so for a direct
  // svg child; here pn-icon sits in between.
  template: `@if (label()) {
      <label class="pn-field-label" [attr.for]="controlId()">{{ label() }}</label>
    }
    <div class="pn-field pn-field-select" [class.pn-field-error]="!!error()">
      <ng-content select="[pnIcon]">
        @if (icon()) {
          <pn-icon [name]="icon()!" [size]="18" />
        }
      </ng-content>
      <select
        #control
        [attr.id]="controlId()"
        [attr.name]="name() ?? null"
        [attr.autocomplete]="autocomplete() ?? null"
        [class.pn-placeholder]="index() < 0 || !value()"
        [required]="required()"
        [disabled]="isDisabled()"
        [attr.aria-label]="ariaLabel() || null"
        [attr.aria-invalid]="error() ? 'true' : null"
        [attr.aria-describedby]="error() || hint() ? hintId() : null"
        (change)="chosen()"
        (blur)="onTouched()"
      >
        @if (placeholder()) {
          <option value="" disabled hidden selected>{{ placeholder() }}</option>
        }
        @for (o of options(); track o.value) {
          <option [value]="o.value" [disabled]="!!o.disabled">{{ o.label }}</option>
        }
      </select>
      <pn-icon name="chevron-down" [size]="18" style="pointer-events: none" />
    </div>
    @if (error() || hint()) {
      <div pnFieldHint [id]="hintId()" [hint]="hint()" [error]="error()"></div>
    }`,
})
export class PnSelect extends PnFieldControl {
  readonly options = input.required<PnSelectOption[]>();
  readonly value = model<string>();
  readonly label = input<string>();
  readonly hint = input<string>();
  /** Replaces the hint and marks the control as invalid; says what to do. */
  readonly error = input<string>();
  /** Says what is chosen (“Choose country”); not an option itself. */
  readonly placeholder = input<string>();
  /** A built-in `IconName` or an app icon from `PN_ICONS`; a custom svg goes into the `pnIcon` slot. */
  readonly icon = input<IconName | (string & {})>();

  /** The option of the value, -1 without a match. */
  protected readonly index = computed(() =>
    this.options().findIndex((o) => o.value === this.value()),
  );

  constructor() {
    super();
    // After rendering, because the option of a value may arrive together with it.
    afterRenderEffect({
      write: () => {
        this.options();
        this.value(); // also when a choice is taken back: the index is then the old one, the native select is not
        const select = this.control()?.nativeElement as HTMLSelectElement | undefined;
        const index = this.index() + (this.placeholder() ? 1 : 0);
        if (select && select.selectedIndex !== index) select.selectedIndex = index;
      },
    });
  }

  protected chosen(): void {
    const v = this.control()?.nativeElement.value ?? '';
    this.value.set(v);
    this.onChange(v);
  }
  /** `null` (e.g. after `reset()` of a nullable control) selects nothing. */
  writeValue(v: string | null): void {
    this.value.set(v ?? undefined);
  }
}
