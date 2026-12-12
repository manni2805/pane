import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';
import type { IconName } from '@manni2805/pane/core';
import { PnIcon } from '@manni2805/pane/icon';
import { glassClass } from '@manni2805/pane/internal/util';

export type PnToastTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface PnToastAction {
  /** A verb: “Undo”. */
  label: string;
  onClick?: () => void;
}

const ICONS: Partial<Record<PnToastTone, IconName>> = {
  info: 'info',
  success: 'check-circle',
  warning: 'alert',
  danger: 'error',
};

/**
 * Pane `Toast`: `<pn-toast tone="success">Appointment saved</pn-toast>`. Apps normally put one `<pn-toaster />` into
 * the page and call `PnToast.show()`. The tone brings its icon; only `danger` is announced immediately.
 */
@Component({
  selector: 'pn-toast',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { '[class]': 'classes', '[attr.role]': "tone() === 'danger' ? 'alert' : 'status'" },
  template: `@if (icon(); as name) {
      <span [class]="'pn-toast-icon pn-toast-' + tone()"
        ><pn-icon [name]="name" [size]="20"
      /></span>
    }
    <span class="pn-toast-text"><ng-content /></span>
    @if (action(); as a) {
      <button type="button" class="pn-toast-action" (click)="a.onClick?.()">{{ a.label }}</button>
    }`,
})
export class PnToastComponent {
  readonly tone = input<PnToastTone>('neutral');
  readonly action = input<PnToastAction>();
  protected readonly classes = `pn-toast ${glassClass('thick')} pn-float`;
  protected readonly icon = computed(() => ICONS[this.tone()]);
}
