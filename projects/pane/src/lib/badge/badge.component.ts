import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';
import type { IconName } from '../../icons/pane-icons';
import { PnIcon } from '../icon/icon.component';

export type PnBadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

/** Status tones bring their icon: colour is never the only signal. */
const TONE_ICON: Partial<Record<PnBadgeTone, IconName>> = {
  success: 'check',
  warning: 'alert',
  danger: 'error',
};

/** Pane `Badge`, a small status label: `<pn-badge tone="success">Paid</pn-badge>`. */
@Component({
  selector: 'pn-badge',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { '[class]': 'classes()' },
  template: `@if (icon(); as name) {
      <pn-icon [name]="name" [size]="12" [strokeWidth]="2.25" />
    }
    <ng-content />`,
})
export class PnBadge {
  readonly tone = input<PnBadgeTone>('neutral');

  protected readonly icon = computed(() => TONE_ICON[this.tone()]);
  protected readonly classes = computed(() =>
    this.tone() === 'neutral' ? 'pn-badge' : `pn-badge pn-badge-${this.tone()}`,
  );
}
