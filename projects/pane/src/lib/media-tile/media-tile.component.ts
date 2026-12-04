import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';

/**
 * Pane `MediaTile`, a picture with room for glass controls in the corners and a caption below:
 *
 * ```html
 * <pn-media-tile src="/cabin.jpg" alt="Cabin at the lake" title="Cabin" subtitle="2 nights">
 *   <pn-artwork pnMedia fill seed="cabin" />
 *   <button pnIconButton pnTopEnd icon="heart" label="Save"></button>
 * </pn-media-tile>
 * ```
 *
 * `pnMedia` shows without `src` and when the picture does not load. Only glass controls belong in the corners
 * (`pnTopStart`, `pnTopEnd`, `pnBottomStart`, `pnBottomEnd`). A decorative picture has no `alt`.
 */
@Component({
  selector: 'pn-media-tile',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // The reference leaves out corners and captions without content. Angular cannot ask a slot whether it is
  // filled, but CSS can: these boxes contain nothing but comments then.
  styles: `
    pn-media-tile:where(:not([hidden])) {
      display: block;
    }
    pn-media-tile .pn-media-slot:empty,
    pn-media-tile .pn-media-cap > :empty,
    pn-media-tile .pn-media-cap:not(:has(> :not(:empty))) {
      display: none;
    }
  `,
  // A static title="…" would otherwise also be a native tooltip.
  host: { '[attr.title]': 'null' },
  template: `<figure class="pn-media">
    <div class="pn-media-frame" [style.aspect-ratio]="ratio() || '4 / 3'">
      @if (src() && src() !== failed()) {
        <img [src]="src()" [alt]="alt() ?? ''" loading="lazy" (error)="failed.set(src())" />
      } @else {
        <ng-content select="[pnMedia]" />
      }
      <div class="pn-media-slot pn-media-ts"><ng-content select="[pnTopStart]" /></div>
      <div class="pn-media-slot pn-media-te"><ng-content select="[pnTopEnd]" /></div>
      <div class="pn-media-slot pn-media-bs"><ng-content select="[pnBottomStart]" /></div>
      <div class="pn-media-slot pn-media-be"><ng-content select="[pnBottomEnd]" /></div>
    </div>
    <figcaption class="pn-media-cap">
      <div class="pn-media-title">{{ title() }}<ng-content select="[pnTitle]" /></div>
      <div class="pn-media-sub">{{ subtitle() }}<ng-content select="[pnSubtitle]" /></div>
    </figcaption>
  </figure>`,
})
export class PnMediaTile {
  readonly src = input<string>();
  /** Describes what can be seen; leave it out for decorative pictures. */
  readonly alt = input<string>();
  /** Aspect ratio of the frame; 4 / 3 by default. */
  readonly ratio = input<string>();
  /** Plain text; markup goes into the `pnTitle` slot. */
  readonly title = input<string>();
  /** Plain text; markup goes into the `pnSubtitle` slot. */
  readonly subtitle = input<string>();
  /** The `src` that did not load. A new `src` gets its own try. */
  protected readonly failed = signal<string | undefined>(undefined);
}
