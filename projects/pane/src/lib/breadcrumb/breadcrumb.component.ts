import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';

export interface PnBreadcrumbItem {
  label: string;
  /** Renders a link. */
  href?: string;
  /** Renders a button without `href`; on a link `event.preventDefault()` lets a router take over. */
  onClick?: (event: MouseEvent) => void;
}

/**
 * Pane `Breadcrumb`: path through deep hierarchies on desktop, from the top level to the current page,
 * `<pn-breadcrumb [items]="path" />`. The last entry is the current page and never a link. The row stays on one line;
 * when space runs out, the front levels shrink first.
 * Markup as `Breadcrumb` in components/bundle.js with `role="navigation"` on the host. The chevron is a plain `<svg>`
 * instead of `pn-icon`: components.css sizes and spaces it with `.pn-crumb-item > svg`.
 */
@Component({
  selector: 'pn-breadcrumb',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'pn-crumb',
    role: 'navigation',
    '[attr.aria-label]': 'label() || texts().path',
  },
  // A custom element is inline.
  styles: `
    :where(pn-breadcrumb) {
      display: block;
    }
  `,
  template: `<ol class="pn-crumb-list">
    @for (it of levels(); track $index) {
      <li class="pn-crumb-item" [style.flex-shrink]="it.shrink">
        @if ($last) {
          <span class="pn-crumb-current" aria-current="page">
            <span class="pn-crumb-label">{{ it.label }}</span>
          </span>
        } @else if (it.href !== undefined) {
          <a class="pn-crumb-link" [href]="it.href" (click)="it.onClick?.($event)">
            <span class="pn-crumb-label">{{ it.label }}</span>
          </a>
        } @else if (it.onClick) {
          <button type="button" class="pn-crumb-link" (click)="it.onClick($event)">
            <span class="pn-crumb-label">{{ it.label }}</span>
          </button>
        } @else {
          <span class="pn-crumb-text">
            <span class="pn-crumb-label">{{ it.label }}</span>
          </span>
        }
        @if (!$last) {
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            focusable="false"
            aria-hidden="true"
          >
            <path [attr.d]="chevron" />
          </svg>
        }
      </li>
    }
  </ol>`,
})
export class PnBreadcrumb {
  readonly items = input.required<PnBreadcrumbItem[]>();
  /** Name of the navigation for screen readers, default “Path”. */
  readonly label = input<string>();

  protected readonly texts = inject(PnI18n).texts;
  protected readonly chevron = PN_ICON_PATHS['chevron-right'];
  /** Every step towards the root shrinks ten times as fast. */
  protected readonly levels = computed(() => {
    const items = this.items();
    return items.map((it, i) => ({ ...it, shrink: 10 ** Math.min(items.length - 1 - i, 6) }));
  });
}
