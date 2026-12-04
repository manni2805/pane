import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/** Pane `Card`: opaque content card on `surface`, never glass. `<pn-card>…</pn-card>`. */
@Component({
  selector: 'pn-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'pn-card' },
  // The reference renders a div; :where() keeps the rule weaker than every class of the app.
  styles: ':where(pn-card:not([hidden])) { display: block; }',
  template: `<ng-content />`,
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- the specification gives Card no inputs
export class PnCard {}
