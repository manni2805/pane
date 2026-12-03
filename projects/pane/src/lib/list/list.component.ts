import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/**
 * Pane `List`: an opaque group of `pn-list-row` with an optional header and footer text.
 * `<pn-list header="Notifications"><pn-list-row title="Push" /></pn-list>`; rich header and footer go into
 * the slots `pnHeader` and `pnFooter`.
 */
@Component({
  selector: 'pn-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'pn-list' },
  // A component cannot ask whether a slot is filled, so an empty part is hidden instead of left out.
  styles: `
    :where(pn-list:not([hidden])) {
      display: block;
    }
    .pn-list-head:empty,
    .pn-list-foot:empty {
      display: none;
    }
  `,
  template: `<div class="pn-list-head">{{ header() }}<ng-content select="[pnHeader]" /></div>
    <div class="pn-list-body" role="list"><ng-content /></div>
    <div class="pn-list-foot">{{ footer() }}<ng-content select="[pnFooter]" /></div>`,
})
export class PnList {
  /** Short, in sentence case. */
  readonly header = input<string>();
  /** An explanatory sentence. */
  readonly footer = input<string>();
}
