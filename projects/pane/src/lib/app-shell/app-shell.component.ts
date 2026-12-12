import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  model,
} from '@angular/core';
import { PnSidebar, type PnNavItem, type PnNavSection } from '../sidebar/sidebar.component';
import { PnTabBar } from '../tab-bar/tab-bar.component';
import type { PnMaterial } from '@manni2805/pane/core';

/**
 * Pane `AppShell`: the frame of an app, once and outermost,
 * `<pn-app-shell [items]="items" [(value)]="page">…</pn-app-shell>`. From 840px the navigation is a Sidebar (a rail up
 * to 1200px), below it a TabBar with the first five entries. `mobile: false` keeps an entry out of the TabBar,
 * `desktop: false` out of the Sidebar. The TabBar has buttons only: an entry with `href` just changes the value there.
 * `pnHeader` and `pnFooter` go into the Sidebar. Markup as `AppShell` in components/bundle.js on the host.
 */
@Component({
  selector: 'pn-app-shell',
  standalone: true,
  imports: [PnSidebar, PnTabBar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'pn-shell' },
  template: `<div class="pn-shell-side">
      <pn-sidebar
        [items]="items()"
        [sections]="sections()"
        [value]="active()"
        [header]="header()"
        [footer]="footer()"
        [label]="label()"
        [material]="material()"
        [collapsed]="collapsed()"
        (valueChange)="value.set($event)"
      >
        <ng-content select="[pnHeader]" ngProjectAs="[pnHeader]" />
        <ng-content select="[pnFooter]" ngProjectAs="[pnFooter]" />
      </pn-sidebar>
    </div>
    <main class="pn-shell-main" [class.pn-shell-bleed]="bleed()">
      <div class="pn-shell-inner"><ng-content /></div>
    </main>
    <div class="pn-shell-tabs">
      <pn-tab-bar
        [items]="tabs()"
        [value]="active()"
        [label]="label()"
        [material]="material()"
        (valueChange)="value.set($event)"
      />
    </div>`,
})
export class PnAppShell {
  readonly items = input<PnNavItem[]>([]);
  /** Groups of entries; replaces `items`. */
  readonly sections = input<PnNavSection[]>();
  /** The active area; without it the first entry is active. */
  readonly value = model<string>();
  readonly header = input<string>();
  readonly footer = input<string>();
  /** Fixes the rail (`true`) or the full width (`false`); without it the width of the window decides. */
  readonly collapsed = input<boolean | undefined, unknown>(undefined, {
    transform: (v: unknown) => (v === undefined || v === null ? undefined : booleanAttribute(v)),
  });
  /** `thick` over images. */
  readonly material = input<PnMaterial>();
  /** The content runs edge to edge, e.g. for maps or media. */
  readonly bleed = input(false, { transform: booleanAttribute });
  /** Name of the navigation for screen readers, default “Main navigation”. */
  readonly label = input<string>();

  private readonly all = computed(() => this.sections()?.flatMap((s) => s.items) ?? this.items());
  protected readonly tabs = computed(() =>
    this.all()
      .filter((it) => it.mobile !== false)
      .slice(0, 5),
  );
  /** Passed on explicitly, so that Sidebar and TabBar do not each mark their own first entry. */
  protected readonly active = computed(() => this.value() ?? this.all()[0]?.value);
}
