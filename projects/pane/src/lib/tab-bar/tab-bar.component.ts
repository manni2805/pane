import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  inject,
  input,
  model,
} from '@angular/core';
import type { IconName } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import { PnIcon } from '../icon/icon.component';
import { PnSlidePick } from '../slide/slide-pick.directive';
import { countText } from '../util/count-text';
import { glassClass, type PnMaterial } from '../util/glass';

export interface PnTabItem {
  value: string;
  /** One word, at most about 10 characters. */
  label: string;
  /** A built-in `IconName` or an app icon from `PN_ICONS` (as `PnIcon.name`). */
  icon: IconName | (string & {});
  /** Counter on the icon; nothing for 0, “9+” from ten. */
  badge?: number | string;
  /** Counter for screen readers instead of “3 new”. */
  badgeLabel?: string;
}

/**
 * Pane `TabBar`: floating glass capsule for the main navigation with 3–5 destinations,
 * `<pn-tab-bar [items]="items" [(value)]="page" />`. The app positions it. Without a value the first entry is active;
 * a value that is not in the bar marks none. The `accent-tint` thumb glides to the active tab; sliding along the bar
 * navigates on release (PnSlidePick). Markup as `TabBar` in components/bundle.js with `role="navigation"` on the host.
 */
@Component({
  selector: 'pn-tab-bar',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [PnSlidePick],
  host: {
    role: 'navigation',
    '[class]': 'classes()',
    '[attr.aria-label]': 'label() || texts().mainNavigation',
  },
  // Read out, not shown. The reference puts the counter into an aria-label, but then axe reports that the name
  // lacks the visible “9+” (label-content-name-mismatch).
  // The svg rules repeat `.pn-tab > svg` of components.css, which does not match through pn-icon: the icon under the
  // finger is magnified.
  styles: `
    .pn-tab-sr {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    .pn-tab > pn-icon > svg {
      transition:
        color var(--pn-dur-state),
        scale 0.3s var(--pn-spring);
    }
    .pn-slide-drag .pn-tab.pn-slide-over > pn-icon > svg {
      scale: 1.08;
    }
    [data-reduce-motion] .pn-tab.pn-slide-over > pn-icon > svg {
      scale: none !important;
    }
    @media (prefers-reduced-motion: reduce) {
      .pn-tab.pn-slide-over > pn-icon > svg {
        scale: none !important;
      }
    }
  `,
  // The counter is created anew for each number (@for tracks the text), so that it pops again.
  template: `<span class="pn-slide-thumb pn-tab-thumb" aria-hidden="true"></span>
    @for (it of tabs(); track it.value; let i = $index) {
      <button
        type="button"
        class="pn-tab"
        data-pn-slide
        [class.pn-slide-over]="slide.over() === i"
        [attr.aria-current]="i === index() ? 'page' : null"
        (click)="value.set(it.value)"
      >
        <pn-icon [name]="it.icon" [size]="24" />
        <span class="pn-tab-label">{{ it.label }}</span>
        @if (it.words) {
          <span class="pn-tab-sr">, {{ it.words }}</span>
        }
        @for (c of it.counts; track c) {
          <span class="pn-count pn-tab-count" aria-hidden="true">{{ c }}</span>
        }
      </button>
    }`,
})
export class PnTabBar {
  readonly items = input.required<PnTabItem[]>();
  readonly value = model<string>();
  /** `thick` over images or video. */
  readonly material = input<PnMaterial>();
  /** Name of the navigation for screen readers, default “Main navigation”. */
  readonly label = input<string>();

  protected readonly texts = inject(PnI18n).texts;
  protected readonly slide = inject(PnSlidePick);
  protected readonly classes = computed(() => `pn-tabbar ${glassClass(this.material())} pn-float`);
  protected readonly tabs = computed(() =>
    this.items().map((it) => {
      const count = countText(it.badge);
      return {
        ...it,
        counts: count ? [count] : [],
        words: count ? it.badgeLabel || this.texts().newCount(it.badge ?? '') : '',
      };
    }),
  );
  protected readonly index = computed(() => {
    const value = this.value();
    return value === undefined ? 0 : this.items().findIndex((it) => it.value === value);
  });

  constructor() {
    this.slide.connect({
      index: this.index,
      pick: (i) => {
        const item = this.items()[i];
        if (item) this.value.set(item.value);
      },
    });
    afterRenderEffect(() => {
      this.tabs();
      this.index();
      this.slide.place();
    });
  }
}
