import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import type { IconName } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import { PnIcon } from '../icon/icon.component';
import { countText } from '../util/count-text';
import type { PnMaterial } from '@manni2805/pane/core';
import { glassClass } from '../util/glass';

/**
 * Pane `IconButton` on the native `<button>`: `<button pnIconButton icon="bell" label="Notifications" [badge]="3"></button>`.
 * `label` is required and becomes the accessible name; a counter is added to it. A custom svg goes into the `pnIcon` slot.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- attribute component on a native <button> (API of the specification)
  selector: 'button[pnIconButton]',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'classes()',
    '[attr.type]': 'type()',
    '[attr.aria-label]': 'name()',
    '[disabled]': 'disabled()',
  },
  template: `@if (icon()) {
      <pn-icon [name]="icon()!" [size]="20" />
    }
    <ng-content select="[pnIcon]" />
    @for (c of counts(); track c) {
      <span class="pn-count" aria-hidden="true">{{ c }}</span>
    }`,
})
export class PnIconButton {
  readonly label = input.required<string>();
  /** A built-in `IconName` or an app icon from `PN_ICONS` (as `PnIcon.name`). */
  readonly icon = input<IconName | (string & {})>();
  readonly variant = input<'glass' | 'accent' | 'plain'>('glass');
  readonly material = input<PnMaterial>();
  /** @deprecated since specification 2.2.0: every icon button has one size; `sm` renders like the default. */
  readonly size = input<'sm' | 'md'>('md');
  readonly badge = input<number | string>();
  /** Counter for screen readers instead of “3 new”. Keep the visible number in it (WCAG 2.5.3). */
  readonly badgeLabel = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly type = input<'button' | 'submit' | 'reset'>('button');

  private readonly i18n = inject(PnI18n);
  protected readonly count = computed(() => countText(this.badge()));
  /** One entry or none: tracking by the text re-creates the span, so its animation replays per number. */
  protected readonly counts = computed(() => [this.count()].filter((c) => c !== null));
  protected readonly name = computed(() =>
    this.count()
      ? `${this.label()}, ${this.badgeLabel() || this.i18n.texts().newCount(this.count() ?? '')}`
      : this.label(),
  );
  protected readonly classes = computed(() => {
    const v = this.variant();
    return `pn-icbtn ${v === 'glass' ? glassClass(this.material() ?? 'thin') : 'pn-icbtn-' + v}`;
  });
}
