import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import { PnI18n } from '@manni2805/pane/core';

/** Pane `Spinner` (markup as in components/bundle.js). The default label follows the language (`PnI18n`). */
@Component({
  selector: 'pn-spinner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'pn-spinner',
    role: 'status',
    '[attr.aria-label]': 'ariaLabel()',
    '[style.width.px]': 'size()',
    '[style.height.px]': 'size()',
  },
  template: `<svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2.25"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" opacity="0.2" />
    <path d="M12 3a9 9 0 0 1 9 9" />
  </svg>`,
})
export class PnSpinner {
  readonly size = input(24, { transform: numberAttribute });
  /** Accessible name; defaults to “Loading” / “Lädt”. */
  readonly label = input<string>();
  private readonly i18n = inject(PnI18n);
  protected readonly ariaLabel = computed(() => this.label() ?? this.i18n.texts().loading);
}
