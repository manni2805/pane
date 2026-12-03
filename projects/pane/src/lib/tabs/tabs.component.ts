import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  input,
  model,
  viewChild,
  viewChildren,
} from '@angular/core';
import type { IconName } from '../../icons/pane-icons';
import { PnIcon } from '../icon/icon.component';

export interface PnTabsItem {
  value: string;
  /** One or two words. */
  label: string;
  /** A built-in `IconName` or an app icon from `PN_ICONS` (as `PnIcon.name`). */
  icon?: IconName | (string & {});
  /** Count next to the label. */
  badge?: number | string;
  /** Panel below the tabs; without it the app renders the content itself. */
  content?: string | TemplateRef<unknown>;
}

let lastId = 0;

/**
 * Pane `Tabs` for the sections of a page on desktop: `<pn-tabs [items]="items" [(value)]="section" label="Client" />`.
 * Tab list with automatic activation: arrow keys, Home and End move focus and selection together. Exactly one tab is
 * selected: the one of `value`, otherwise the first. The underline springs to the selected tab.
 * Markup as `Tabs` in components/bundle.js; the host is the pn-tabs element.
 */
@Component({
  selector: 'pn-tabs',
  standalone: true,
  imports: [NgTemplateOutlet, PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'pn-tabs' },
  // A custom element is inline.
  styles: `
    :where(pn-tabs) {
      display: block;
    }
  `,
  // The panel is created anew for each tab (@for tracks the value), so that it animates in.
  template: `<div class="pn-tabs-list" role="tablist" [attr.aria-label]="label()">
      <span #line class="pn-tabs-ind" aria-hidden="true"></span>
      @for (it of items(); track it.value; let i = $index) {
        <button
          #tab
          type="button"
          role="tab"
          class="pn-tabs-tab"
          [id]="id + '-t' + i"
          [attr.aria-selected]="i === index()"
          [attr.aria-controls]="i === index() && panels().length ? id + '-p' + i : null"
          [attr.tabindex]="i === index() ? 0 : -1"
          (click)="pick(i)"
          (keydown)="key($event)"
        >
          @if (it.icon) {
            <pn-icon [name]="it.icon" [size]="18" />
          }
          <span class="pn-tabs-label" [attr.data-text]="it.label">
            <span class="pn-tabs-text">{{ it.label }}</span>
          </span>
          @if (it.badge !== undefined && it.badge !== null) {
            <span class="pn-tabs-badge">{{ it.badge }}</span>
          }
        </button>
      }
    </div>
    @for (panel of panels(); track panel.value) {
      <div
        class="pn-tabs-panel"
        role="tabpanel"
        tabindex="0"
        [id]="id + '-p' + index()"
        [attr.aria-labelledby]="id + '-t' + index()"
      >
        @if (panel.template) {
          <ng-container [ngTemplateOutlet]="panel.template" />
        } @else {
          {{ panel.text }}
        }
      </div>
    }`,
})
export class PnTabs {
  readonly items = input.required<PnTabsItem[]>();
  readonly value = model<string>();
  /** Name of the tab list for screen readers. */
  readonly label = input.required<string>();

  protected readonly id = `pn-tb${++lastId}`;
  protected readonly index = computed(() => {
    const value = this.value();
    return Math.max(
      0,
      this.items().findIndex((it) => it.value === value),
    );
  });
  /** The panel of the selected tab, or none. */
  protected readonly panels = computed(() => {
    const it = this.items()[this.index()];
    if (it?.content === undefined || it.content === null) return [];
    return it.content instanceof TemplateRef
      ? [{ value: it.value, template: it.content, text: '' }]
      : [{ value: it.value, template: null, text: it.content }];
  });
  private readonly tabs = viewChildren<ElementRef<HTMLElement>>('tab');
  private readonly line = viewChild.required<ElementRef<HTMLElement>>('line');
  /** Where the underline is: a tab that reports an unchanged size must not stop the spring. */
  private placed = '';

  constructor() {
    afterRenderEffect(() => {
      this.items();
      this.index();
      this.place(!this.placed);
    });
    afterRenderEffect((onCleanup) => {
      const tabs = this.tabs();
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.place(true));
      for (const tab of tabs) observer.observe(tab.nativeElement);
      onCleanup(() => observer.disconnect());
    });
  }

  protected pick(i: number, focus = false): void {
    const it = this.items()[i];
    const tab = this.tabs()[i]?.nativeElement;
    if (!it || !tab) return;
    if (i !== this.index()) this.value.set(it.value);
    if (focus) tab.focus();
    // A half-hidden tab moves fully into the strip. jsdom has no scrollIntoView.
    (tab as Partial<HTMLElement>).scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }

  protected key(e: KeyboardEvent): void {
    const n = this.items().length;
    if (!n || e.altKey || e.ctrlKey || e.metaKey) return;
    const i = this.index();
    const target: Record<string, number> = {
      ArrowRight: (i + 1) % n,
      ArrowLeft: (i - 1 + n) % n,
      Home: 0,
      End: n - 1,
    };
    const next = target[e.key];
    if (next === undefined) return;
    e.preventDefault();
    this.pick(next, true);
  }

  /** Puts the underline below the label of the selected tab; `snap` without the spring. */
  private place(snap: boolean): void {
    const tab = this.tabs()[this.index()]?.nativeElement;
    const line = this.line().nativeElement;
    if (!tab) return;
    const pad = parseFloat(getComputedStyle(tab).paddingLeft) || 0;
    const left = `${tab.offsetLeft + pad}px`;
    const width = `${Math.max(0, tab.offsetWidth - 2 * pad)}px`;
    if (this.placed === `${left} ${width}`) return;
    this.placed = `${left} ${width}`;
    if (snap) line.classList.add('pn-tabs-ind-snap');
    line.style.left = left;
    line.style.width = width;
    line.classList.add('pn-tabs-ind-on');
    if (snap) {
      void line.offsetWidth; // applies the position before the spring is back
      line.classList.remove('pn-tabs-ind-snap');
    }
  }
}
