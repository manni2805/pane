import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';

/**
 * Pane `Tooltip` around a control that shows only an icon:
 * `<pn-tooltip label="Search"><button pnIconButton icon="search" label="Search"></button></pn-tooltip>`.
 * components.css shows it on hover and keyboard focus, never on touch. The control carries its name itself.
 */
@Component({
  selector: 'pn-tooltip',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { '[class]': 'classes()' },
  template: `<ng-content /><span class="pn-tip-bubble" role="tooltip" aria-hidden="true">{{
      label()
    }}</span>`,
})
export class PnTooltip {
  readonly label = input.required<string>();
  /** At the edge of the window choose the side that points into it; the tooltip does not move aside by itself. */
  readonly side = input<'top' | 'bottom' | 'start' | 'end'>('top');
  protected readonly classes = computed(() =>
    this.side() === 'top' ? 'pn-tip' : `pn-tip pn-tip-${this.side()}`,
  );
}
