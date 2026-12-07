import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  linkedSignal,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import type { IconName } from '../../icons/pane-icons';
import { PnButton } from '../button/button.component';
import { PnCheckbox } from '../checkbox/checkbox.component';
import { PnFieldHint } from '../field/field-hint.component';
import { fieldId } from '../field/field-id';
import { PnI18n } from '../i18n/pn-i18n';
import { PnIcon } from '../icon/icon.component';
import type { PnSelectOption } from '../select/select.component';

/** Greatest height of the list, as in components.css. */
const LIST_MAX = 260;
/** Height of a row, for the height the list would like to have. */
const ROW = 44;
/** Padding of the panel and the reset button. */
const CHROME = 80;
/** Distance to the field and to the edge of the window together. */
const GAP = 16;

/**
 * Pane `MultiSelect`: several values out of a longer list,
 * `<pn-multi-select label="Accounts" [options]="o" [(value)]="accounts" />` or with a form control. Nothing selected
 * means “all” and shows the placeholder. The field looks like `PnSelect`; the choice opens as a glass panel with
 * checkboxes below it, or above when there is more room. A press outside, Escape or moving the focus on closes it.
 * Markup and classes as `MultiSelect` in components/bundle.js on the host. The panel is a group of checkboxes: the
 * `listbox` of the reference must contain options, which checkboxes are not.
 */
@Component({
  selector: 'pn-multi-select',
  standalone: true,
  imports: [PnButton, PnCheckbox, PnFieldHint, PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PnMultiSelect), multi: true },
  ],
  // `id` and `aria-label` belong to the button.
  host: {
    class: 'pn-multi',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '(click)': 'clicked($event)',
    '(focusout)': 'blurred($event)',
  },
  // The svg rules repeat `.pn-field-multi > svg:last-child` of components.css, which does not match through pn-icon.
  // The same goes for the row, whose class sits on pn-checkbox and not on the label. The ring of the focused button is
  // the one of the field. A disabled field fades like the others, which components.css finds by their native control.
  styles: `
    pn-multi-select:where(:not([hidden])) {
      display: block;
    }
    .pn-field-multi > pn-icon:last-child > svg {
      pointer-events: none;
      transition: transform 0.2s;
    }
    .pn-field-multi.pn-multi-open > pn-icon:last-child > svg {
      transform: rotate(180deg);
    }
    @media (prefers-reduced-motion: reduce) {
      .pn-field-multi > pn-icon:last-child > svg {
        transition: none;
      }
    }
    [data-reduce-motion] .pn-field-multi > pn-icon:last-child > svg {
      transition: none;
    }
    .pn-multi-row > .pn-check {
      padding: var(--space-2) 0;
    }
    .pn-multi-trigger:focus-visible {
      outline: none;
    }
    .pn-field-multi:has(.pn-multi-trigger:disabled) {
      opacity: var(--opacity-disabled);
    }
    .pn-field-multi:has(.pn-multi-trigger:disabled),
    .pn-multi-trigger:disabled {
      cursor: default;
    }
  `,
  template: `@if (label()) {
      <span class="pn-field-label" [id]="labelId()">{{ label() }}</span>
    }
    <div
      class="pn-field pn-field-select pn-field-multi"
      [class.pn-placeholder]="selected().length === 0"
      [class.pn-multi-open]="open()"
      [class.pn-field-error]="!!error()"
    >
      <ng-content select="[pnIcon]">
        @if (icon()) {
          <pn-icon [name]="icon()!" [size]="18" />
        }
      </ng-content>
      <button
        #trigger
        type="button"
        class="pn-multi-trigger"
        [id]="controlId()"
        [disabled]="isDisabled()"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="open() ? panelId() : null"
        [attr.aria-labelledby]="label() ? labelId() + ' ' + controlId() : null"
        [attr.aria-label]="!label() && ariaLabel() ? ariaLabel() + ', ' + text() : null"
        [attr.aria-describedby]="error() || hint() ? hintId() : null"
      >
        <span class="pn-multi-text">{{ text() }}</span>
      </button>
      <pn-icon name="chevron-down" [size]="18" />
    </div>
    @if (error() || hint()) {
      <div pnFieldHint [id]="hintId()" [hint]="hint()" [error]="error()"></div>
    }
    @if (open()) {
      <div
        #panel
        role="group"
        class="pn-multi-panel pn-glass pn-glass-thick pn-float"
        [class.pn-multi-end]="place().end"
        [class.pn-multi-up]="place().up"
        [id]="panelId()"
        [attr.aria-labelledby]="label() ? labelId() : ariaLabel() ? null : controlId()"
        [attr.aria-label]="label() ? null : ariaLabel() || null"
      >
        <div class="pn-multi-list" [style.max-height.px]="place().height">
          @for (o of options(); track o.value) {
            <pn-checkbox
              #box
              class="pn-multi-row"
              [checked]="has(o.value)"
              [disabled]="!!o.disabled"
              (checkedChange)="toggle(o.value, $event, box)"
              >{{ o.label }}</pn-checkbox
            >
          }
        </div>
        <div class="pn-multi-actions">
          <button
            pnButton
            variant="tinted"
            size="sm"
            block
            [disabled]="!value().length"
            (click)="reset()"
          >
            {{ resetLabel() || texts().reset }}
          </button>
        </div>
      </div>
    }`,
})
export class PnMultiSelect implements ControlValueAccessor {
  readonly options = input.required<PnSelectOption[]>();
  /** The chosen values in the order in which they were chosen. */
  readonly value = model<string[]>([]);
  readonly label = input<string>();
  /** Shown while nothing is selected, default “All”. */
  readonly placeholder = input<string>();
  /** Own text from two selected options on, default “2 selected”. */
  readonly summary = input<(selected: PnSelectOption[]) => string>();
  /** Text of the button that clears the selection, default “Reset”. */
  readonly resetLabel = input<string>();
  readonly hint = input<string>();
  /** Replaces the hint; says what to do. */
  readonly error = input<string>();
  /** A built-in `IconName` or an app icon from `PN_ICONS`; a custom svg goes into the `pnIcon` slot. */
  readonly icon = input<IconName | (string & {})>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Id of the button; generated when not set. */
  readonly id = input<string>();
  /** Accessible name for the rare field without a visible label. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

  protected readonly texts = inject(PnI18n).texts;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  private readonly ownId = fieldId('pn-ms');
  protected readonly controlId = computed(() => this.id() || this.ownId);
  protected readonly labelId = computed(() => `${this.controlId()}-label`);
  protected readonly hintId = computed(() => `${this.controlId()}-hint`);
  protected readonly panelId = computed(() => `${this.controlId()}-panel`);

  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  /** Closes when the field becomes disabled and stays closed afterwards. */
  protected readonly open = linkedSignal<boolean, boolean>({
    source: this.isDisabled,
    computation: () => false,
  });
  protected readonly place = signal({ end: false, up: false, height: LIST_MAX });

  protected readonly selected = computed(() => this.options().filter((o) => this.has(o.value)));
  protected readonly text = computed(() => {
    const selected = this.selected();
    const [first] = selected;
    if (!first) return this.placeholder() || this.texts().all;
    if (selected.length === 1) return first.label;
    return this.summary()?.(selected) ?? this.texts().selectedCount(selected.length);
  });

  private onChange: (v: string[]) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    const doc = inject(DOCUMENT);
    effect((onCleanup) => {
      if (!this.open()) return;
      const away = (e: Event) => {
        if (!this.host.contains(e.target as Node)) this.leave();
      };
      // In the capture phase and stopped, so that Escape does not close the Sheet around the field as well.
      const key = (e: KeyboardEvent) => {
        if (e.key !== 'Escape' || e.isComposing) return;
        e.preventDefault();
        e.stopPropagation();
        this.focus({ preventScroll: true });
        this.open.set(false);
      };
      doc.addEventListener('pointerdown', away, true);
      doc.addEventListener('keydown', key, true);
      onCleanup(() => {
        doc.removeEventListener('pointerdown', away, true);
        doc.removeEventListener('keydown', key, true);
      });
    });
    afterRenderEffect({
      read: () => {
        const panel = this.panel()?.nativeElement;
        if (panel) this.measure(panel, this.options().length);
      },
    });
  }

  /** Moves the focus to the button. */
  focus(options?: FocusOptions): void {
    this.trigger().nativeElement.focus(options);
  }

  /** The whole field opens, not only the text (3.13.3). */
  protected clicked(e: Event): void {
    if (this.isDisabled() || !(e.target as Element).closest('.pn-field')) return;
    // Not every browser focuses a clicked button, and the icons are not part of it.
    this.focus({ preventScroll: true });
    this.open.update((open) => !open);
  }

  /**
   * Without a new element the focus has not moved on: pressing a label or the panel takes it away for a moment, and so
   * does another window. While the panel is open, `pointerdown` decides instead.
   */
  protected blurred(e: FocusEvent): void {
    const next = e.relatedTarget as Node | null;
    if (next ? !this.host.contains(next) : !this.open()) this.leave();
  }
  private leave(): void {
    this.open.set(false);
    this.onTouched();
  }

  protected has(value: string): boolean {
    return this.value().includes(value);
  }
  protected toggle(value: string, on: boolean, box: PnCheckbox): void {
    if (on === this.has(value)) return;
    const rest = this.value().filter((v) => v !== value);
    this.choose(on ? [...rest, value] : rest);
    // The checkbox has switched by itself. Its binding does not notice when the app takes the change back at once.
    box.checked.set(this.has(value));
  }
  protected reset(): void {
    // The button becomes disabled and would lose the focus.
    this.focus({ preventScroll: true });
    this.choose([]);
  }
  private choose(value: string[]): void {
    this.value.set(value);
    this.onChange(value);
  }

  /** The panel keeps to the window, inside a Sheet or Dialog to its edges (3.13.2). */
  private measure(panel: HTMLElement, options: number): void {
    const view = panel.ownerDocument.defaultView;
    if (!view) return;
    const host = this.host.getBoundingClientRect();
    const frame = this.host.closest('.pn-sheet, .pn-dialog')?.getBoundingClientRect();
    const below = Math.min(frame?.bottom ?? Infinity, view.innerHeight) - host.bottom - GAP;
    const above = host.top - Math.max(frame?.top ?? 0, 0) - GAP;
    const up = Math.min(LIST_MAX, options * ROW) + CHROME > below && above > below;
    this.place.set({
      end: host.left + Math.max(host.width, panel.offsetWidth) > view.innerWidth - 8,
      up,
      height: Math.max(120, Math.min(LIST_MAX, (up ? above : below) - CHROME)),
    });
  }

  /** `null` (e.g. after `reset()` of a nullable control) selects nothing. */
  writeValue(v: string[] | null): void {
    this.value.set(v ?? []);
  }
  registerOnChange(fn: (v: string[]) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(d: boolean): void {
    this.formDisabled.set(d);
  }
}
