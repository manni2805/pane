import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import type { IconName } from '../../icons/pane-icons';
import { PnIcon } from '../icon/icon.component';

/**
 * Pane `EmptyState`: what is missing (`title`), how that changes (content) and one action (`pnAction`).
 * `<pn-empty-state icon="calendar" title="No appointments yet">Add the first one.<button pnButton pnAction
 * variant="tinted">Add appointment</button></pn-empty-state>`. Further slots: `pnTitle`, `pnIcon`.
 */
@Component({
  selector: 'pn-empty-state',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // `title` is an input; as an attribute it would also show the native tooltip.
  host: { class: 'pn-empty', '[attr.title]': 'null' },
  // A component cannot ask whether a slot is filled, so an empty part is hidden instead of left out.
  styles: `
    .pn-empty > .pn-empty-icon:empty,
    .pn-empty-text:empty,
    .pn-empty-action:empty {
      display: none;
    }
  `,
  template: `<span class="pn-empty-icon" aria-hidden="true">
      @if (icon()) {
        <pn-icon [name]="icon()!" [size]="28" />
      }
      <ng-content select="[pnIcon]"
    /></span>
    <div class="pn-empty-title">{{ title() }}<ng-content select="[pnTitle]" /></div>
    <div class="pn-empty-text"><ng-content /></div>
    <div class="pn-empty-action"><ng-content select="[pnAction]" /></div>`,
})
export class PnEmptyState {
  /** A built-in `IconName` or an app icon from `PN_ICONS` (as `PnIcon.name`). */
  readonly icon = input<IconName | (string & {})>();
  readonly title = input<string>();
}
