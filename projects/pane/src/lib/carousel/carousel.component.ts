import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { PnI18n } from '../i18n/pn-i18n';
import { PnIconButton } from '../icon-button/icon-button.component';
import { PnPageDots } from '../page-dots/page-dots.component';

/** Elements with a meaning of their own: they become slides, but keep their role and name. */
const OWN_MEANING = 'img, picture, video, a, button, [role], [aria-hidden="true"]';

/** Scrolling has come to rest when no scroll event arrives for this long. */
const REST_MS = 120;

/**
 * Pane `Carousel`, a few slides of the same kind to swipe through:
 *
 * ```html
 * <pn-carousel label="Photos of the cabin" [(index)]="photo" peek>
 *   @for (p of photos; track p.id) { <pn-media-tile [src]="p.src" [alt]="p.alt" /> }
 * </pn-carousel>
 * ```
 *
 * Every direct child is one slide. Angular cannot wrap projected children, so unlike the reference there is no
 * wrapper: the child itself gets the class, the role and the name (“2 of 5”). Put an image, a link or another
 * element with a role of its own into a `<div>`. Scroll snap does the swiping; the index follows the scroll position.
 */
@Component({
  selector: 'pn-carousel',
  standalone: true,
  imports: [PnIconButton, PnPageDots],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // The reference is a <div>; a custom element is inline by default.
  styles: 'pn-carousel:where(:not([hidden])) { display: block; }',
  host: {
    class: 'pn-carousel',
    '[class.pn-carousel-peek]': 'peek()',
    role: 'region',
    '[attr.aria-roledescription]': 'i18n.texts().carousel',
    '[attr.aria-label]': 'label()',
  },
  template: `<div class="pn-carousel-view">
      <div
        #track
        class="pn-carousel-track"
        tabindex="0"
        role="group"
        [attr.aria-label]="i18n.texts().slides"
        (keydown)="key($event)"
      >
        <ng-content />
      </div>
      @if (current() > 0) {
        <button
          pnIconButton
          class="pn-carousel-arrow pn-carousel-prev"
          icon="chevron-left"
          [label]="i18n.texts().previousSlide"
          (click)="step(-1)"
        ></button>
      }
      @if (current() < last()) {
        <button
          pnIconButton
          class="pn-carousel-arrow pn-carousel-next"
          icon="chevron-right"
          [label]="i18n.texts().nextSlide"
          (click)="step(1)"
        ></button>
      }
    </div>
    @if (dots() && slides().length > 1) {
      <div class="pn-carousel-dots">
        <pn-page-dots
          [count]="slides().length"
          [current]="current()"
          [label]="i18n.texts().slideOf(current() + 1, slides().length)"
        />
      </div>
    }`,
})
export class PnCarousel {
  readonly label = input.required<string>();
  /** The shown slide, counted from 0. */
  readonly index = model(0);
  /** The next slide shows at the edge. */
  readonly peek = input(false, { transform: booleanAttribute });
  /** PageDots under the slides; never shown for a single slide. */
  readonly dots = input(true, { transform: booleanAttribute });

  protected readonly i18n = inject(PnI18n);
  protected readonly slides = signal<readonly HTMLElement[]>([]);
  protected readonly last = computed(() => Math.max(0, this.slides().length - 1));
  protected readonly current = computed(() =>
    Math.max(0, Math.min(this.last(), Math.round(this.index()) || 0)),
  );

  private readonly doc = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.ownerDocument;
  private readonly trackRef = viewChild.required<ElementRef<HTMLElement>>('track');
  /** Slides that got role and name here, so that they are updated as well. */
  private readonly named = new WeakSet<Element>();
  /** The index the scroll position is known to match. */
  private seen = 0;
  /** Target of a scroll started here: slides passed on the way are not reported. */
  private aim: number | null = null;
  private placed = false;
  /** Width of the track when the shown slide was last put in place; 0 while it is hidden. */
  private width = 0;
  private frame = 0;
  private rest: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const track = this.trackRef().nativeElement;
      const read = () => this.slides.set(Array.from(track.children) as HTMLElement[]);
      read();
      const observer = new MutationObserver(read);
      observer.observe(track, { childList: true });
      // Listened to here instead of in the template: passive, and scrolling does not check the app.
      const release = () => (this.aim = null); // a finger or the wheel takes over
      track.addEventListener('scroll', () => this.scrolled(), { passive: true });
      for (const type of ['pointerdown', 'touchstart', 'wheel'])
        track.addEventListener(type, release, { passive: true });
      // jsdom, in which apps test, has no ResizeObserver.
      const resize =
        typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => this.resized());
      resize?.observe(track);
      destroyRef.onDestroy(() => {
        observer.disconnect();
        resize?.disconnect();
        cancelAnimationFrame(this.frame);
        clearTimeout(this.rest);
      });
    });
    afterRenderEffect({ write: () => this.nameSlides() });
    afterRenderEffect({ mixedReadWrite: () => this.showCurrent() });
  }

  protected key(e: KeyboardEvent): void {
    // Keys pressed on a control inside a slide belong to that control.
    if (e.target !== e.currentTarget || e.altKey || e.ctrlKey || e.metaKey) return;
    const target: Record<string, number> = {
      ArrowRight: this.current() + 1,
      ArrowLeft: this.current() - 1,
      Home: 0,
      End: this.last(),
    };
    const to = target[e.key];
    if (to === undefined) return;
    e.preventDefault();
    this.go(to);
  }
  protected step(by: number): void {
    const to = this.current() + by;
    // At the end this arrow goes away: the track takes the focus instead of dropping it.
    if (to <= 0 || to >= this.last()) this.trackRef().nativeElement.focus({ preventScroll: true });
    this.go(to);
  }

  private go(to: number): void {
    const i = Math.max(0, Math.min(this.last(), to));
    if (i !== this.current()) this.index.set(i);
  }
  private nameSlides(): void {
    const slides = this.slides();
    const t = this.i18n.texts();
    slides.forEach((slide, i) => {
      slide.classList.add('pn-carousel-slide');
      if (!this.named.has(slide)) {
        if (slide.matches(OWN_MEANING)) return;
        this.named.add(slide);
      }
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', t.slide);
      slide.setAttribute('aria-label', t.itemOf(i + 1, slides.length));
    });
  }
  /** An index that did not come from scrolling moves its slide into view. */
  private showCurrent(): void {
    const i = this.current();
    if (!this.slides().length) return;
    const first = !this.placed;
    this.placed = true;
    if (i === this.seen) return;
    this.seen = i;
    this.scrollToSlide(i, first || this.calm() ? 'auto' : 'smooth');
  }
  /** A carousel in a closed panel has no size yet, and another width moves every slide: put the shown one in place. */
  private resized(): void {
    const width = this.trackRef().nativeElement.clientWidth;
    if (width === this.width) return;
    this.width = width;
    if (width) this.scrollToSlide(this.current(), 'auto');
  }
  private scrollToSlide(i: number, behavior: ScrollBehavior): void {
    const track = this.trackRef().nativeElement;
    const left = this.leftOf(i);
    // A scroll on its way elsewhere has to be turned back, even if it has not moved yet.
    if (this.aim === null && Math.abs(track.scrollLeft - left) <= 1) return;
    this.aim = i;
    // jsdom, in which apps test, has no scrollTo
    if (typeof track.scrollTo === 'function') track.scrollTo({ left, behavior });
    else track.scrollLeft = left;
  }
  private scrolled(): void {
    clearTimeout(this.rest);
    this.rest = setTimeout(() => this.follow(true), REST_MS);
    this.frame ||= requestAnimationFrame(() => {
      this.frame = 0;
      this.follow(false);
    });
  }
  private follow(settled: boolean): void {
    const track = this.trackRef().nativeElement;
    if (!track.clientWidth) return; // hidden in the meantime: the position says nothing
    if (this.aim !== null) {
      if (!settled && Math.abs(track.scrollLeft - this.leftOf(this.aim)) > 1) return;
      this.aim = null;
    }
    const i = this.nearest();
    this.seen = i;
    if (i !== this.current()) this.index.set(i);
  }
  /** Scroll position that shows slide i, limited to how far the track can scroll. */
  private leftOf(i: number): number {
    const track = this.trackRef().nativeElement;
    const [first] = this.slides();
    const slide = this.slides()[i];
    if (!first || !slide) return 0;
    const left = slide.offsetLeft - first.offsetLeft;
    return Math.max(0, Math.min(left, track.scrollWidth - track.clientWidth));
  }
  /** The slide whose resting position is closest to where the track is now. */
  private nearest(): number {
    const { scrollLeft } = this.trackRef().nativeElement;
    let best = 0;
    let distance = Infinity;
    this.slides().forEach((_, i) => {
      const d = Math.abs(this.leftOf(i) - scrollLeft);
      if (d < distance - 0.5) {
        distance = d;
        best = i;
      }
    });
    return best;
  }
  /** Motion is reduced by the system or by data-reduce-motion on the root element. */
  private calm(): boolean {
    return (
      this.doc.documentElement.hasAttribute('data-reduce-motion') ||
      !!this.doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
  }
}
