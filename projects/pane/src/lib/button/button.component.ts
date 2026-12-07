import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import type { IconName } from '../../icons/pane-icons';
import { PnIcon } from '../icon/icon.component';
import { PnSpinner } from '../spinner/spinner.component';

/**
 * Pane `Button` as an attribute component on the native `<button>`:
 * `<button pnButton variant="filled" size="lg" block>{{ t('common.save') }}</button>`.
 * Markup and classes as `Button` in components/bundle.js (pn-btn, pn-btn-<variant>, pn-glass for glass/destructive,
 * pn-btn-sm/-lg, pn-btn-block). `loading` disables the button and shows the spinner instead of the icon
 * (also instead of a custom `pnIcon` svg). Disabling moves focus away from the button in some browsers;
 * keep the focus where the user expects it when a long action finishes.
 * The button is `type="button"` unless the template sets `type="submit"`.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- attribute component on a native <button> (API of the specification)
  selector: 'button[pnButton]',
  standalone: true,
  imports: [PnIcon, PnSpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'classes()',
    '[attr.type]': 'type()',
    '[disabled]': 'disabled() || loading()',
    '[attr.aria-busy]': 'loading() || null',
  },
  // The spinner is hidden from assistive technology: the label stays the name of the button, and
  // aria-busy plus disabled tell the state (a status role has no effect inside a button).
  template: ` @if (loading()) {
      <pn-spinner [size]="20" aria-hidden="true" />
    } @else {
      @if (icon()) {
        <pn-icon [name]="icon()!" [size]="20" />
      }
      <ng-content select="[pnIcon]" />
    }
    <span class="pn-btn-label"><ng-content /></span>`,
})
export class PnButton {
  readonly variant = input<'filled' | 'glass' | 'tinted' | 'plain' | 'destructive'>('filled');
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly block = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** A built-in `IconName` or an app icon from `PN_ICONS` (as `PnIcon.name`). */
  readonly icon = input<IconName | (string & {})>();
  readonly type = input<'button' | 'submit' | 'reset'>('button');

  protected readonly classes = computed(() => {
    const v = this.variant();
    return [
      'pn-btn',
      'pn-btn-' + v,
      v === 'glass' && 'pn-glass',
      v === 'destructive' && 'pn-glass pn-glass-thick',
      this.size() !== 'md' && 'pn-btn-' + this.size(),
      this.block() && 'pn-btn-block',
    ]
      .filter(Boolean)
      .join(' ');
  });
}
