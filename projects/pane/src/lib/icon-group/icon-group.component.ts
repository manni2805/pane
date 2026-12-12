import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';
import type { PnMaterial } from '@manni2805/pane/core';
import { glassClass } from '@manni2805/pane/internal/util';

/** Pane `IconGroup`: one glass capsule with one or two `<button pnIconButton variant="plain">`. */
@Component({
  selector: 'pn-icon-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { role: 'group', '[class]': 'classes()', '[attr.aria-label]': 'label()' },
  template: `<ng-content />`,
})
export class PnIconGroup {
  readonly label = input.required<string>();
  readonly material = input<PnMaterial>('thin');
  protected readonly classes = computed(() => `pn-icgroup ${glassClass(this.material())}`);
}
