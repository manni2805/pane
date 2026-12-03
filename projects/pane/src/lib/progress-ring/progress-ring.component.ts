import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
  type AfterContentChecked,
  type TemplateRef,
} from '@angular/core';
import { numberOr } from '../util/number-or';
import { projected } from '../util/projected';

/**
 * Pane `ProgressRing` for a single goal, as a full circle or with `shape="half"` as a half ring:
 * `<pn-progress-ring label="Savings goal" [value]="0.64">64%</pn-progress-ring>`.
 * The content sits in the centre (a short number or an icon). Markup as `ProgressRing` in
 * components/bundle.js: the ring starts empty and fills when it appears; changes animate through the
 * transitions of components.css.
 */
@Component({
  selector: 'pn-progress-ring',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'pn-ring',
    '[class.pn-ring-half]': 'half()',
    '[class.pn-ring-full]': 'calm()',
    '[class.pn-ring-zero]': 'drawn() === 0',
    role: 'progressbar',
    '[attr.aria-label]': 'label()',
    'aria-valuemin': '0',
    '[attr.aria-valuemax]': 'max()',
    '[attr.aria-valuenow]': 'current()',
    '[style.width.px]': 'size()',
    '[style.height.px]': 'height()',
  },
  template: `<ng-template #content><ng-content /></ng-template>
    <svg
      [attr.width]="size()"
      [attr.height]="height()"
      [attr.viewBox]="'0 0 ' + size() + ' ' + height()"
      fill="none"
      aria-hidden="true"
    >
      @if (half()) {
        <path
          class="pn-ring-track"
          [attr.d]="arc()"
          [attr.stroke-width]="strokeWidth()"
          stroke-linecap="round"
        />
        <path
          class="pn-ring-fill"
          [attr.d]="arc()"
          [attr.stroke-width]="strokeWidth()"
          stroke-linecap="round"
          [attr.stroke-dasharray]="length()"
          [attr.stroke-dashoffset]="offset()"
        />
      } @else {
        <circle
          class="pn-ring-track"
          [attr.cx]="size() / 2"
          [attr.cy]="size() / 2"
          [attr.r]="radius()"
          [attr.stroke-width]="strokeWidth()"
        />
        <circle
          class="pn-ring-fill"
          [attr.cx]="size() / 2"
          [attr.cy]="size() / 2"
          [attr.r]="radius()"
          [attr.stroke-width]="strokeWidth()"
          stroke-linecap="round"
          [attr.stroke-dasharray]="length()"
          [attr.stroke-dashoffset]="offset()"
          [attr.transform]="'rotate(-90 ' + size() / 2 + ' ' + size() / 2 + ')'"
        />
      }
    </svg>
    @if (centre.present()) {
      <span class="pn-ring-label" [style.height.px]="half() ? radius() : null"
        ><ng-container [ngTemplateOutlet]="content"
      /></span>
    }`,
})
export class PnProgressRing implements AfterContentChecked {
  /** Accessible name. */
  readonly label = input.required<string>();
  readonly value = input.required({ transform: numberOr(0) });
  readonly max = input(1, { transform: numberOr(1) });
  /** Diameter in px; with `shape="half"` the width, the height is radius plus stroke width. */
  readonly size = input(64, { transform: numberOr(64) });
  readonly strokeWidth = input(6, { transform: numberOr(6) });
  readonly shape = input<'full' | 'half'>('full');

  private readonly contentTemplate = viewChild<TemplateRef<unknown>>('content');
  protected readonly centre = projected(this.contentTemplate);

  protected readonly half = computed(() => this.shape() === 'half');
  protected readonly radius = computed(() => (this.size() - this.strokeWidth()) / 2);
  protected readonly height = computed(() =>
    this.half() ? this.radius() + this.strokeWidth() : this.size(),
  );
  /** From the left over the top to the right. */
  protected readonly arc = computed(() => {
    const r = this.radius();
    const edge = this.strokeWidth() / 2;
    const y = r + edge;
    return `M ${edge} ${y} A ${r} ${r} 0 0 1 ${this.size() - edge} ${y}`;
  });
  protected readonly length = computed(() => (this.half() ? 1 : 2) * Math.PI * this.radius());

  /** The value within 0 and `max`, as ARIA asks for. */
  protected readonly current = computed(() => Math.min(this.max(), Math.max(0, this.value())));
  /** Set two frames after the first render, so that the transition starts from the empty ring. */
  private readonly armed = signal(false);
  protected readonly drawn = computed(() => (this.armed() ? this.current() : 0));
  protected readonly offset = computed(() => this.length() * (1 - this.drawn() / this.max()));

  private readonly share = computed(() => this.current() / this.max());
  private readonly change = linkedSignal<number, { share: number; falling: boolean }>({
    source: this.share,
    computation: (share, previous) => ({
      share,
      falling: previous !== undefined && share < previous.value.share,
    }),
  });
  /**
   * The spring may overshoot only while the arc grows towards a value well inside the ring. Going down or
   * to nearly full takes the plain ease, otherwise a round dot shows at the far end.
   */
  protected readonly calm = computed(() => {
    // Read on every change: it is lazy and would otherwise compare with an outdated share.
    const { share, falling } = this.change();
    return falling || share > 0.9;
  });

  constructor() {
    const view = inject(DOCUMENT).defaultView;
    let frame = 0;
    afterNextRender(() => {
      if (!view) return;
      frame = view.requestAnimationFrame(() => {
        frame = view.requestAnimationFrame(() => this.armed.set(true));
      });
    });
    inject(DestroyRef).onDestroy(() => {
      if (frame) view?.cancelAnimationFrame(frame);
    });
  }

  ngAfterContentChecked(): void {
    this.centre.read();
  }
}
