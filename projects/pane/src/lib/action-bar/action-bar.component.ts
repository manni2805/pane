import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';
import { glassClass, type PnMaterial } from '../util/glass';

/**
 * Pane `ActionBar`: glass bar at the bottom edge with the one action that completes the screen,
 * `<pn-action-bar title="49 €" subtitle="Total"><button pnButton size="lg">Book</button></pn-action-bar>`.
 * The app pins it to the bottom edge; the space for the home indicator is included. Not together with a TabBar.
 * Markup as `ActionBar` in components/bundle.js on the host element.
 */
@Component({
  selector: 'pn-action-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'classes()',
    '[attr.title]': 'null', // the input is not a native tooltip
  },
  // The info part stays in the DOM without content (React leaves it out).
  styles: `
    .pn-actionbar-info:not(:has(> :not(:empty))) {
      display: none;
    }
  `,
  template: `<div class="pn-actionbar-info">
      <div class="pn-actionbar-sub">{{ subtitle() }}<ng-content select="[pnSubtitle]" /></div>
      <div class="pn-actionbar-title">{{ title() }}<ng-content select="[pnTitle]" /></div>
    </div>
    <div class="pn-actionbar-actions"><ng-content /></div>`,
})
export class PnActionBar {
  /** What matters for the decision, e.g. the total price. */
  readonly title = input<string>();
  /** Small line above the title. */
  readonly subtitle = input<string>();
  /** `thick` over images. */
  readonly material = input<PnMaterial>();
  protected readonly classes = computed(() => `pn-actionbar ${glassClass(this.material())}`);
}
