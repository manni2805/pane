import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { numberOr } from '@manni2805/pane/internal/util';

/**
 * Pane `StatGroup`, a row of two to four `<pn-stat>` with the most important number first. Tiles grow with
 * their value and move to the next line when space is short. Give every tile directly to the group.
 */
@Component({
  selector: 'pn-stat-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'pn-stat-group', '[style.--pn-stat-min]': "min() ? min() + 'px' : null" },
  template: '<ng-content />',
})
export class PnStatGroup {
  /** Minimum tile width in px; components.css uses 200 without it. */
  readonly min = input(undefined, { transform: numberOr(undefined) });
}
