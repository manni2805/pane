import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { PnIcon } from '../icon/icon.component';

/** Internal: the line below a field. An error replaces the hint and gets the warning icon. */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- keeps the native <div> of the reference markup
  selector: 'div[pnFieldHint]',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'pn-field-hint', '[class.pn-field-hint-error]': '!!error()' },
  template: `@if (error()) {
      <pn-icon name="alert" [size]="14" />
    }
    {{ error() || hint() }}`,
})
export class PnFieldHint {
  readonly hint = input<string>();
  readonly error = input<string>();
}
