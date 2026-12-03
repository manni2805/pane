import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  ViewEncapsulation,
  computed,
  inject,
  input,
  signal,
  type OnInit,
} from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import type { IconName } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import { PnIcon } from '../icon/icon.component';

export interface PnBannerAction {
  label: string;
  onClick: () => void;
}

type Tone = 'info' | 'success' | 'warning' | 'danger';

const ICONS: Record<Tone, IconName> = {
  info: 'info',
  success: 'check-circle',
  warning: 'alert',
  danger: 'error',
};

/** Length of pn-banner-out in components.css. */
const LEAVE_MS = 360;
/** Time for the app to remove the banner before it would appear again. */
const RETURN_MS = 120;

/**
 * Pane `Banner`: a note in the content that stays until the state changes.
 * `<pn-banner tone="warning" title="Trial ends in 3 days" [action]="book" (closed)="hide()">…</pn-banner>`.
 * The close button appears only when the app listens to `(closed)`. Closing and the secondary action
 * shrink the banner away first and call back then; with reduced motion they call back at once.
 * `danger` is announced immediately (`role="alert"`), the other tones politely.
 */
@Component({
  selector: 'pn-banner',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'classes()',
    '[class.pn-banner-leaving]': 'leaving()',
    '[style.--pn-bh]': 'height()',
    '[attr.role]': 'tone() === "danger" ? "alert" : "status"',
    // `title` is an input; as an attribute it would also show the native tooltip.
    '[attr.title]': 'null',
  },
  // A component cannot ask whether a slot is filled, so an empty part is hidden instead of left out.
  styles: `
    .pn-banner-title:empty,
    .pn-banner-text:empty {
      display: none;
    }
  `,
  template: `<span class="pn-banner-icon"><pn-icon [name]="icon()" [size]="20" /></span>
    <div class="pn-banner-body">
      <div class="pn-banner-title">{{ title() }}<ng-content select="[pnTitle]" /></div>
      <div class="pn-banner-text"><ng-content /></div>
      @if (action(); as main) {
        @if (secondaryAction(); as second) {
          <div class="pn-banner-actions">
            <button type="button" class="pn-banner-action" (click)="main.onClick()">
              {{ main.label }}
            </button>
            <button
              type="button"
              class="pn-banner-action pn-banner-action-secondary"
              (click)="postpone(second)"
            >
              {{ second.label }}
            </button>
          </div>
        } @else {
          <button type="button" class="pn-banner-action" (click)="main.onClick()">
            {{ main.label }}
          </button>
        }
      }
    </div>
    @if (closable()) {
      <button
        type="button"
        class="pn-banner-close"
        [attr.aria-label]="texts().close"
        (click)="leave(close)"
      >
        <pn-icon name="close" [size]="16" />
      </button>
    }`,
})
export class PnBanner implements OnInit {
  readonly tone = input<Tone>('info');
  readonly title = input<string>();
  readonly action = input<PnBannerAction>();
  /** For postponing (“Later”), next to `action` and never without it. */
  readonly secondaryAction = input<PnBannerAction>();

  private readonly closing = new EventEmitter<void>();
  /** The user dismissed the banner. Built on an emitter because `output()` cannot tell whether someone listens. */
  readonly closed = outputFromObservable(this.closing);

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private timer: ReturnType<typeof setTimeout> | undefined;
  protected readonly texts = inject(PnI18n).texts;
  protected readonly closable = signal(false);
  protected readonly leaving = signal(false);
  protected readonly height = signal<string | null>(null);
  protected readonly icon = computed(() => ICONS[this.tone()]);
  protected readonly classes = computed(() => `pn-banner pn-banner-${this.tone()}`);
  protected readonly close = () => this.closing.emit();

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  ngOnInit(): void {
    this.closable.set(this.closing.observed);
  }

  protected postpone(action: PnBannerAction): void {
    // Not passed on as a bare function: the action may use `this`, as the main action does.
    this.leave(() => action.onClick());
  }

  protected leave(then: () => void): void {
    if (this.leaving()) return;
    if (this.reducedMotion()) {
      then();
      return;
    }
    this.height.set(`${this.element.offsetHeight}px`);
    this.leaving.set(true);
    this.timer = setTimeout(() => {
      // Set before the callback: it may destroy the banner, which clears this timer.
      this.timer = setTimeout(() => this.leaving.set(false), RETURN_MS);
      then();
    }, LEAVE_MS);
  }

  private reducedMotion(): boolean {
    const view = this.doc.defaultView;
    return (
      this.doc.documentElement.hasAttribute('data-reduce-motion') ||
      // jsdom and some embedded views have no matchMedia.
      (typeof view?.matchMedia === 'function' &&
        view.matchMedia('(prefers-reduced-motion: reduce)').matches)
    );
  }
}
