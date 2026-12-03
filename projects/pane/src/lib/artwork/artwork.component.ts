import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';

export type PnArtworkVariant = 'dune' | 'shore' | 'nook' | 'stack' | 'orbit' | 'arch';

type Tone = 'a' | 'c' | 'd';

/** Unit: hundredths of the shorter side, measured in the 100 × 100 box that hangs on the corner `at`. */
type Shape = { tone: Tone; at: string } & (
  | { rect: readonly [x: number, y: number, width: number, height: number, radius: number] }
  | { circle: readonly [cx: number, cy: number, r: number] }
  | { path: string }
);

/** The order is part of the specification: a seed picks by position. */
const ORDER: readonly PnArtworkVariant[] = ['dune', 'shore', 'nook', 'stack', 'orbit', 'arch'];

// Every shape hangs on a corner or an edge, so it keeps its size and its place in every aspect ratio.
const MOTIFS: Record<PnArtworkVariant, readonly Shape[]> = {
  dune: [
    { tone: 'a', at: 'xMinYMax', rect: [-10, 66.7, 73.3, 50, 7.3] },
    { tone: 'c', at: 'xMaxYMin', circle: [75, 20, 11.7] },
    { tone: 'd', at: 'xMaxYMax', rect: [46.7, 73.3, 66.7, 46.7, 7.3] },
  ],
  shore: [
    { tone: 'd', at: 'xMinYMin', rect: [-6.7, -23.3, 80, 43.3, 7.3] },
    { tone: 'a', at: 'xMidYMax', rect: [-1000, 73.3, 2100, 40, 0] },
    { tone: 'c', at: 'xMinYMax', circle: [26.7, 73.3, 8] },
  ],
  nook: [
    { tone: 'a', at: 'xMaxYMin', rect: [53.3, -13.3, 56.7, 50, 7.3] },
    { tone: 'd', at: 'xMinYMax', rect: [10.7, 73.3, 50, 36.7, 7.3] },
    { tone: 'c', at: 'xMaxYMax', rect: [50, 75.3, 30, 14.7, 7.3] },
  ],
  stack: [
    { tone: 'a', at: 'xMidYMid', rect: [6.7, 18.7, 50, 50, 7.3] },
    { tone: 'd', at: 'xMidYMid', rect: [40, 41.3, 50, 50, 7.3] },
    { tone: 'c', at: 'xMaxYMin', circle: [72.7, 23.3, 9.3] },
  ],
  orbit: [
    { tone: 'a', at: 'xMinYMax', circle: [46.7, 60, 36.7] },
    { tone: 'd', at: 'xMaxYMin', rect: [42, 18.7, 50, 18.7, 9.3] },
    { tone: 'c', at: 'xMaxYMax', circle: [72, 72.7, 11.3] },
  ],
  arch: [
    { tone: 'a', at: 'xMidYMax', path: 'M23.3 110V50a26.7 26.7 0 0 1 53.4 0V110Z' },
    { tone: 'd', at: 'xMidYMax', rect: [-1000, 83.3, 2100, 30, 0] },
    { tone: 'c', at: 'xMinYMin', circle: [23.3, 29.3, 10] },
  ],
};

/** FNV-1a: small and stable, so the same seed gives the same picture on every device. */
function hash(text: string): number {
  let n = 2166136261;
  for (let i = 0; i < text.length; i++) n = Math.imul(n ^ text.charCodeAt(i), 16777619);
  return n >>> 0;
}

/**
 * Pane `Artwork`, an abstract picture where a photo is missing:
 * `<pn-artwork [seed]="entry.id" />`, or `<pn-artwork pnMedia fill [seed]="entry.id" />` inside a `pn-media-tile`.
 * The same `seed` always gives the same picture (six motifs, each also mirrored); `variant` fixes the motif.
 * Decoration: screen readers skip it unless `label` says what it stands for.
 */
@Component({
  selector: 'pn-artwork',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'pn-artwork',
    '[class.pn-artwork-fill]': 'fill()',
    '[class.pn-artwork-flip]': 'flipped()',
    '[style.aspect-ratio]': "fill() ? null : ratio() || '4 / 3'",
    '[attr.role]': "label() ? 'img' : null",
    '[attr.aria-label]': 'label() || null',
    '[attr.aria-hidden]': "label() ? null : 'true'",
  },
  template: `<svg width="100%" height="100%" focusable="false" aria-hidden="true">
    @for (s of shapes(); track $index) {
      <svg
        viewBox="0 0 100 100"
        [attr.preserveAspectRatio]="s.at + ' meet'"
        width="100%"
        height="100%"
      >
        @if (s.circle; as c) {
          <circle [class]="s.tone" [attr.cx]="c[0]" [attr.cy]="c[1]" [attr.r]="c[2]" />
        } @else if (s.rect; as r) {
          <rect
            [class]="s.tone"
            [attr.x]="r[0]"
            [attr.y]="r[1]"
            [attr.width]="r[2]"
            [attr.height]="r[3]"
            [attr.rx]="r[4]"
          />
        } @else {
          <path [class]="s.tone" [attr.d]="s.path" />
        }
      </svg>
    }
  </svg>`,
})
export class PnArtwork {
  readonly variant = input<PnArtworkVariant>();
  readonly seed = input<string | number>();
  /** Mirrors the picture. Without it a seed decides, unless `variant` is fixed. */
  readonly flip = input<boolean | undefined, unknown>(undefined, {
    transform: (v) => (v == null ? undefined : booleanAttribute(v)),
  });
  /** Aspect ratio when it stands alone; 4 / 3 by default. */
  readonly ratio = input<string>();
  /** Fills a parent that is positioned, clips and rounds. */
  readonly fill = input(false, { transform: booleanAttribute });
  readonly label = input<string>();

  private readonly hash = computed(() => {
    const seed = this.seed();
    return seed == null || seed === '' ? 0 : hash(String(seed));
  });
  private readonly fixed = computed(() => {
    const variant = this.variant();
    return variant && ORDER.includes(variant) ? variant : undefined;
  });
  protected readonly flipped = computed(
    () => this.flip() ?? (!this.fixed() && (Math.floor(this.hash() / ORDER.length) & 1) === 1),
  );
  protected readonly shapes = computed(() => {
    const motif = MOTIFS[this.fixed() ?? ORDER[this.hash() % ORDER.length] ?? 'dune'];
    return motif.map((s) => ({
      tone: `pn-artwork-${s.tone}`,
      at: s.at,
      rect: 'rect' in s ? s.rect : null,
      circle: 'circle' in s ? s.circle : null,
      path: 'path' in s ? s.path : null,
    }));
  });
}
