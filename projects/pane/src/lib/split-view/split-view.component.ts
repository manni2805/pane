import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/**
 * Pane `SplitView`: list and detail side by side from 840px, one at a time below,
 * `<pn-split-view [show]="chosen() ? 'detail' : 'list'"><pn-list pnList>…</pn-list><article pnDetail>…</article></pn-split-view>`.
 * If nothing is chosen, put an EmptyState into `pnDetail`. Markup as `SplitView` in components/bundle.js on the host.
 */
@Component({
  selector: 'pn-split-view',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'pn-split',
    '[class.pn-split-show-list]': 'show() !== "detail"',
    '[class.pn-split-show-detail]': 'show() === "detail"',
  },
  template: `<div class="pn-split-list"><ng-content select="[pnList]" /></div>
    <div class="pn-split-detail"><ng-content select="[pnDetail]" /></div>`,
})
export class PnSplitView {
  /** Which of the two is visible below 840px. */
  readonly show = input<'list' | 'detail'>('list');
}
