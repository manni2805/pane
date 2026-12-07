import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
} from '@angular/core';
import type { IconName } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import { PnIcon } from '../icon/icon.component';
import { glassClass, type PnMaterial } from '../util/glass';

export interface PnNavItem {
  value: string;
  label: string;
  /** A built-in `IconName` or an app icon from `PN_ICONS` (as `PnIcon.name`). */
  icon: IconName | (string & {});
  /** Counter on the right of the entry; short, a number. */
  badge?: number | string;
  /** Renders a link instead of a button. */
  href?: string;
  /** `false` keeps the entry out of the TabBar on phones (AppShell). */
  mobile?: boolean;
  /** `false`: only in the TabBar, not in the Sidebar. */
  desktop?: boolean;
}

export interface PnNavSection {
  title?: string;
  items: PnNavItem[];
}

/**
 * Pane `Sidebar`: glass side bar for the main navigation on desktop, `<pn-sidebar [items]="items" [(value)]="page" />`
 * or with `[sections]`. `collapsed` fixes the narrow rail (`true`) or the full width (`false`); without it the
 * surrounding AppShell decides. Without a value the first entry is active. In the rail only the first `pnHeader` and
 * the first `pnFooter` element stay visible, so put the mark or avatar first, then the name.
 * Markup as `Sidebar` in components/bundle.js with `role="navigation"` on the host.
 */
@Component({
  selector: 'pn-sidebar',
  standalone: true,
  imports: [NgTemplateOutlet, PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'navigation',
    '[class]': 'classes()',
    '[attr.aria-label]': 'label() || texts().mainNavigation',
  },
  // Header and footer stay in the DOM without content (React leaves them out).
  styles: `
    .pn-sidebar-head:empty,
    .pn-sidebar-foot:empty {
      display: none;
    }
  `,
  template: `<ng-template #entry let-it>
      <pn-icon [name]="it.icon" [size]="20" />
      <span class="pn-sidebar-label">{{ it.label }}</span>
      @if (it.badge !== undefined && it.badge !== null) {
        <span class="pn-sidebar-badge">{{ it.badge }}</span>
      }
    </ng-template>
    <div class="pn-sidebar-head">{{ header() }}<ng-content select="[pnHeader]" /></div>
    <div class="pn-sidebar-body">
      @for (section of shown(); track $index) {
        <div
          class="pn-sidebar-section"
          [attr.role]="section.title ? 'group' : null"
          [attr.aria-label]="section.title || null"
        >
          @if (section.title) {
            <div class="pn-sidebar-title" aria-hidden="true">{{ section.title }}</div>
          }
          @for (it of section.items; track it.value) {
            @if (it.href) {
              <a
                class="pn-sidebar-item"
                [href]="it.href"
                [attr.aria-current]="it.value === active() ? 'page' : null"
                [attr.data-label]="it.label"
                (click)="follow($event, it.value)"
              >
                <ng-container
                  [ngTemplateOutlet]="entry"
                  [ngTemplateOutletContext]="{ $implicit: it }"
                />
              </a>
            } @else {
              <button
                type="button"
                class="pn-sidebar-item"
                [attr.aria-current]="it.value === active() ? 'page' : null"
                [attr.data-label]="it.label"
                (click)="value.set(it.value)"
              >
                <ng-container
                  [ngTemplateOutlet]="entry"
                  [ngTemplateOutletContext]="{ $implicit: it }"
                />
              </button>
            }
          }
        </div>
      }
    </div>
    <div class="pn-sidebar-foot">{{ footer() }}<ng-content select="[pnFooter]" /></div>`,
})
export class PnSidebar {
  readonly items = input<PnNavItem[]>([]);
  /** Groups of entries; replaces `items`. */
  readonly sections = input<PnNavSection[]>();
  readonly value = model<string>();
  readonly header = input<string>();
  readonly footer = input<string>();
  readonly collapsed = input<boolean | undefined, unknown>(undefined, {
    transform: (v: unknown) => (v === undefined || v === null ? undefined : booleanAttribute(v)),
  });
  /** `thick` over images. */
  readonly material = input<PnMaterial>();
  /** Name of the navigation for screen readers, default “Main navigation”. */
  readonly label = input<string>();

  protected readonly texts = inject(PnI18n).texts;
  private readonly all = computed<PnNavSection[]>(
    () => this.sections() ?? [{ items: this.items() }],
  );
  protected readonly shown = computed(() =>
    this.all()
      .map((s) => ({ title: s.title, items: s.items.filter((it) => it.desktop !== false) }))
      .filter((s) => s.items.length > 0),
  );
  protected readonly active = computed(() => this.value() ?? this.all()[0]?.items[0]?.value);
  protected readonly classes = computed(() => {
    const collapsed = this.collapsed();
    const form = collapsed === undefined ? '' : collapsed ? ' pn-sidebar-rail' : ' pn-sidebar-full';
    return `pn-sidebar ${glassClass(this.material())}${form}`;
  });

  /** A link opened in a new tab or window leaves this page where it is. */
  protected follow(e: MouseEvent, value: string): void {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey) this.value.set(value);
  }
}
