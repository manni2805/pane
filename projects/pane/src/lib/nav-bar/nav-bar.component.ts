import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterEveryRender,
  booleanAttribute,
  computed,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { glassClass, type PnMaterial } from '../util/glass';

/**
 * Pane `NavBar`: glass header of a screen,
 * `<pn-nav-bar title="Bookings"><pn-icon-group pnTrailing label="Actions">…</pn-icon-group></pn-nav-bar>`.
 * `mode="large"` (tab root) shows the large title; without a `pnLeading` part the actions sit next to it
 * (pn-nav-titlerow). `mode="inline"` is the compact bar of sub-pages; with `floating` it becomes three glass chips
 * without a bar. The app controls the change from large to compact and the safe area at the top.
 * The title is a level-1 heading; a second bar shown at the same time gets `[heading]="false"`.
 * Markup and classes as `NavBar` and `FloatingNavBar` in components/bundle.js on the host element. The host has no
 * landmark role, like a `<header>` inside `<main>`; outside `<main>` set `role="banner"` on it.
 */
@Component({
  selector: 'pn-nav-bar',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'classes()',
    '[style.border-radius]': 'large() ? "0" : null',
    '[style.border-width]': 'large() ? "0 0 1px" : null',
    '[style.box-shadow]': 'large() ? "none" : null',
    '[attr.title]': 'null', // the input is not a native tooltip
  },
  // A custom element is inline, and the parts below stay in the DOM without content (React leaves them out).
  styles: `
    :where(pn-nav-bar) {
      display: block;
    }
    .pn-nav-sub:empty,
    .pn-nav-large > .pn-nav-trail:empty {
      display: none;
    }
  `,
  // Each slot exists once, in a template that is placed where the mode needs it. In the title row the bar
  // stays hidden around the leading slot: that is how a leading part that appears later is noticed.
  template: `<ng-template #text>{{ title() }}<ng-content select="[pnTitle]" /></ng-template>
    <ng-template #lead><ng-content select="[pnLeading]" /></ng-template>
    <ng-template #trail><ng-content select="[pnTrailing]" /></ng-template>
    @if (chips()) {
      <div class="pn-nav-float-lead"><ng-container [ngTemplateOutlet]="lead" /></div>
      @if (heading()) {
        <h1 class="pn-nav-float-title pn-glass pn-glass-thin">
          <ng-container [ngTemplateOutlet]="text" />
        </h1>
      } @else {
        <div class="pn-nav-float-title pn-glass pn-glass-thin">
          <ng-container [ngTemplateOutlet]="text" />
        </div>
      }
      <div class="pn-nav-float-trail"><ng-container [ngTemplateOutlet]="trail" /></div>
    } @else {
      <div class="pn-nav-bar" [style.display]="row() ? 'none' : null">
        <div #leadBox class="pn-nav-lead"><ng-container [ngTemplateOutlet]="lead" /></div>
        @if (!large()) {
          <div
            class="pn-nav-title"
            [attr.role]="heading() ? 'heading' : null"
            [attr.aria-level]="heading() ? 1 : null"
          >
            <ng-container [ngTemplateOutlet]="text" />
          </div>
        }
        <div class="pn-nav-trail">
          <ng-container [ngTemplateOutlet]="row() ? null : trail" />
        </div>
      </div>
      @if (large()) {
        <div class="pn-nav-large">
          @if (heading()) {
            <h1 class="pn-nav-large-text"><ng-container [ngTemplateOutlet]="text" /></h1>
          } @else {
            <span class="pn-nav-large-text"><ng-container [ngTemplateOutlet]="text" /></span>
          }
          @if (row()) {
            <div class="pn-nav-trail"><ng-container [ngTemplateOutlet]="trail" /></div>
          }
        </div>
        <div class="pn-nav-sub">{{ subtitle() }}<ng-content select="[pnSubtitle]" /></div>
      }
    }
    <ng-content />`,
})
export class PnNavBar {
  readonly title = input<string>();
  /** Second line below the large title; the compact bar has none. */
  readonly subtitle = input<string>();
  readonly heading = input(true, { transform: booleanAttribute });
  readonly mode = input<'large' | 'inline'>('large');
  /** Three glass chips instead of the compact bar; no effect with `mode="large"`. */
  readonly floating = input(false, { transform: booleanAttribute });
  /** `thick` over images or video. */
  readonly material = input<PnMaterial>();

  private readonly leadBox = viewChild<ElementRef<HTMLElement>>('leadBox');
  private readonly hasLeading = signal(false);
  protected readonly large = computed(() => this.mode() !== 'inline');
  protected readonly chips = computed(() => this.floating() && !this.large());
  /** Large title without leading part: the actions sit at the height of the title. */
  protected readonly row = computed(() => this.large() && !this.hasLeading());
  protected readonly classes = computed(() =>
    this.chips()
      ? 'pn-nav-float'
      : [
          'pn-nav',
          glassClass(this.material()),
          this.large() ? 'pn-nav-largemode' : 'pn-nav-compact',
          this.row() && 'pn-nav-titlerow',
        ]
          .filter(Boolean)
          .join(' '),
  );

  constructor() {
    afterEveryRender({
      read: () => {
        const box = this.leadBox()?.nativeElement;
        if (box) this.hasLeading.set(box.childElementCount > 0);
      },
    });
  }
}
