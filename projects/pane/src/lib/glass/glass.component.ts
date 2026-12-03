import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import { glassClass, type PnMaterial } from '../util/glass';

/**
 * Pane `Glass`: the surface of everything that floats above the content, never of the content itself.
 * `<pn-glass material="thick" radius="lg" floating>…</pn-glass>`. Where React takes `as="nav"`, put the
 * attribute on the native element: `<nav pnGlass aria-label="Tools">…</nav>`.
 */
@Component({
  selector: 'pn-glass, [pnGlass]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'classes()',
    '[style.border-radius]': 'radius() ? "var(--radius-" + radius() + ")" : null',
  },
  // The reference renders a div; :where() keeps the rule weaker than every class of the app.
  styles: ':where(pn-glass:not([hidden])) { display: block; }',
  template: `<ng-content />`,
})
export class PnGlass {
  readonly material = input<PnMaterial>('regular');
  /** Token step of the corner radius. */
  readonly radius = input<'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'pill'>();
  /** Uses `shadow-float`. */
  readonly floating = input(false, { transform: booleanAttribute });
  protected readonly classes = computed(
    () => glassClass(this.material()) + (this.floating() ? ' pn-float' : ''),
  );
}
