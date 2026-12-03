import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  input,
  isDevMode,
  numberAttribute,
} from '@angular/core';
import { PN_ICON_PATHS, type IconName } from '../../icons/pane-icons';

/** Additional icons of an app (e.g. FinTrack: target, plane, car …). Can be provided several times (`multi: true`). */
export const PN_ICONS = new InjectionToken<Record<string, string>[]>('PN_ICONS');

/** Icons that are filled instead of stroked (Pane 3.3.1). */
const FILLED = new Set(['more']);

/** Unknown names already reported, so that a list of icons warns once per name. */
const reported = new Set<string>();

/**
 * Pane `Icon` (React: `Icon({ name, size, strokeWidth, label })`).
 * The host is `display: contents` so that, as in React, only the `<svg>` counts in the DOM.
 * Without `label` the icon is decorative (aria-hidden); with `label` it is an image with a name.
 * `name` is a built-in `IconName` or an app icon from `PN_ICONS`; an unknown name draws nothing and
 * warns once in development mode.
 */
@Component({
  selector: 'pn-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { style: 'display: contents' },
  template: `<svg
    [attr.width]="size()"
    [attr.height]="size()"
    viewBox="0 0 24 24"
    [attr.fill]="filled() ? 'currentColor' : 'none'"
    [attr.stroke]="filled() ? 'none' : 'currentColor'"
    [attr.stroke-width]="strokeWidth()"
    stroke-linecap="round"
    stroke-linejoin="round"
    focusable="false"
    [attr.role]="label() ? 'img' : null"
    [attr.aria-label]="label() || null"
    [attr.aria-hidden]="label() ? null : 'true'"
  >
    <path [attr.d]="path()" />
  </svg>`,
})
export class PnIcon {
  private readonly extra = inject(PN_ICONS, { optional: true }) ?? [];
  // `string & {}` keeps the autocompletion of the built-in names and still accepts app icons.
  readonly name = input.required<IconName | (string & {})>();
  readonly size = input(24, { transform: numberAttribute });
  readonly strokeWidth = input(1.75, { transform: numberAttribute });
  readonly label = input<string>();
  protected readonly filled = computed(() => FILLED.has(this.name()));
  private readonly found = computed(() => {
    const n = this.name();
    for (const set of this.extra) if (set[n]) return set[n];
    return (PN_ICON_PATHS as Record<string, string>)[n];
  });
  protected readonly path = computed(() => this.found() ?? '');

  constructor() {
    if (isDevMode()) {
      effect(() => {
        const n = this.name();
        if (this.found() === undefined && !reported.has(n)) {
          reported.add(n);
          console.warn(
            `pn-icon: unknown icon "${n}". Use an IconName or provide it through PN_ICONS.`,
          );
        }
      });
    }
  }
}
