import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { presence } from '../overlay/presence';
import { PnToBody } from '../overlay/to-body.directive';
import { PnToastComponent, type PnToastAction } from '../toast/toast.component';
import { PnToast, type PnToastEntry } from '../toast/toast.service';

/**
 * Pane `Toaster`: put one `<pn-toaster />` into the app, `PnToast.show()` shows its toasts here. Above a TabBar set
 * `bottom="calc(var(--size-tabbar) + var(--space-6))"`.
 */
@Component({
  selector: 'pn-toaster',
  standalone: true,
  imports: [PnToastComponent, PnToBody],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `@if (phase() !== 'out') {
    <div
      pnToBody
      class="pn-toaster"
      [class.pn-layer-in]="phase() === 'in'"
      [style.bottom]="distance()"
      [attr.inert]="phase() === 'leaving' ? '' : null"
    >
      @for (toast of toasts(); track toast.id) {
        <pn-toast [tone]="toast.tone ?? 'neutral'" [action]="action()">{{
          toast.message
        }}</pn-toast>
      }
    </div>
  }`,
})
export class PnToaster {
  /** Distance from the bottom of the window: a number in px or a CSS length. */
  readonly bottom = input<number | string>();

  private readonly service = inject(PnToast);
  protected readonly phase = presence(computed(() => this.service.current() !== null));
  /** The toast keeps its text while it fades out. A new toast is a new element, so that it is announced. */
  protected readonly toasts = linkedSignal<PnToastEntry | null, PnToastEntry[]>({
    source: this.service.current,
    computation: (current, previous) => (current ? [current] : (previous?.value ?? [])),
  });
  protected readonly action = computed<PnToastAction | undefined>(() => {
    const action = this.toasts()[0]?.action;
    return (
      action && {
        label: action.label,
        onClick: () => {
          // First the toast leaves, so that a toast from `onClick` is not dismissed with it.
          this.service.dismiss();
          action.onClick?.();
        },
      }
    );
  });
  protected readonly distance = computed(() => {
    const bottom = this.bottom();
    return typeof bottom === 'number' ? `${bottom}px` : bottom;
  });
}
