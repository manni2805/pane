import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { PnIcon } from '../icon/icon.component';

/**
 * Pane `Sheet` offline line (spec 3.16.0): when the app cannot save, a line with `wifi-off` and the reason sits
 * above the buttons and the primary action is `disabled`. Put it first among the buttons, in the `pnActions` slot
 * (`<p pnActions pnSheetOffline>Saving needs a connection.</p>`) or in your own `pn-sheet-actions` element.
 * Give it an `id` and point the disabled primary button at it with `aria-describedby`.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- attribute component on a native <p> or <div>, so the line keeps its own element
  selector: 'p[pnSheetOffline], div[pnSheetOffline]',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'pn-sheet-offline' },
  template: `<pn-icon name="wifi-off" [size]="14" /><span><ng-content /></span>`,
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- the line has no inputs, only its text
export class PnSheetOffline {}
