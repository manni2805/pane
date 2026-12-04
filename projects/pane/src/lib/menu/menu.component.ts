import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type { IconName } from '../../icons/pane-icons';
import { PnIcon } from '../icon/icon.component';
import { PnLayer } from '../overlay/layer.component';
import { PnModal } from '../overlay/modal.directive';
import { openAttribute } from '../overlay/open-attribute';
import { presence } from '../overlay/presence';
import { glassClass } from '../util/glass';
import { PnMenuHold } from './menu-hold';

export interface PnMenuItem {
  label: string;
  /** A built-in `IconName` or an app icon from `PN_ICONS` (as `PnIcon.name`). */
  icon?: IconName | (string & {});
  shortcut?: string;
  onSelect?: () => void;
  destructive?: boolean;
  disabled?: boolean;
}

/** The trigger, or the pointer position of a context menu. */
export type PnMenuAnchor = Element | ElementRef<Element> | { x: number; y: number };

/**
 * Pane `Menu` with two to seven actions for one element. The easiest way is the trigger directive:
 * `<button pnIconButton icon="more" label="More actions" [pnMenuTrigger]="menu"></button>
 * <pn-menu #menu label="Booking" [items]="items" />`. Or the app controls it with `open`, `anchor` and `closed`
 * (give such a trigger `aria-haspopup="menu"`). Both work together, e.g. one menu for the trigger and the right-click.
 * Without `open` and without a trigger it renders in place; set `[open]="false"` when the triggers come later.
 */
@Component({
  selector: 'pn-menu',
  standalone: true,
  imports: [NgTemplateOutlet, PnIcon, PnLayer, PnModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `<ng-template #content>
      <div
        role="menu"
        tabindex="-1"
        [attr.aria-label]="label()"
        [class]="classes"
        (keydown)="key($event)"
      >
        <span class="pn-menu-hl" aria-hidden="true"></span>
        @for (item of items(); track $index) {
          <button
            type="button"
            role="menuitem"
            class="pn-menu-item"
            [class.pn-menu-item-danger]="item.destructive"
            [style.--pn-i]="$index"
            [disabled]="!!item.disabled"
            [tabIndex]="$index === firstEnabled() ? 0 : -1"
            (click)="pick(item)"
          >
            <span class="pn-menu-label">{{ item.label }}</span>
            @if (item.shortcut) {
              <span class="pn-menu-shortcut">{{ item.shortcut }}</span>
            }
            @if (item.icon) {
              <pn-icon [name]="item.icon" [size]="20" />
            }
          </button>
        }
      </div>
    </ng-template>
    @if (!presented()) {
      <ng-container [ngTemplateOutlet]="content" />
    } @else if (phase() !== 'out') {
      <div pnLayer="menu" [phase]="phase()" (scrimClick)="close()">
        <div
          #position
          class="pn-menu-pos"
          [pnModal]="phase()"
          [returnTo]="anchorElement()"
          first=".pn-menu-item:not(:disabled)"
          (dismiss)="close()"
        >
          <ng-container [ngTemplateOutlet]="content" />
        </div>
      </div>
    }`,
})
export class PnMenu {
  readonly items = input.required<PnMenuItem[]>();
  /** Name of the menu for screen readers. */
  readonly label = input.required<string>();
  readonly open = input<boolean | undefined, unknown>(undefined, { transform: openAttribute });
  readonly anchor = input<PnMenuAnchor>();
  /** Edge of the trigger the menu lines up with; `start` for context menus. */
  readonly align = input<'start' | 'end'>('end');
  readonly closed = output();

  /** Triggers that open this menu, and the one that has it open. For `PnMenuTrigger`. @internal */
  readonly triggers = signal<readonly HTMLElement[]>([]);
  /** @internal */
  readonly openTrigger = signal<HTMLElement | null>(null);
  /** Stays true when the last trigger goes, or the menu would suddenly appear in place. */
  private readonly hadTrigger = linkedSignal<boolean, boolean>({
    source: () => this.triggers().length > 0,
    computation: (has, previous) => has || !!previous?.value,
  });

  protected readonly classes = `pn-menu ${glassClass('thick')} pn-float`;
  protected readonly presented = computed(() => this.open() !== undefined || this.hadTrigger());
  protected readonly phase = presence(computed(() => !!this.open() || this.openTrigger() !== null));
  private readonly shown = computed(() => this.phase() === 'pre' || this.phase() === 'in');
  protected readonly firstEnabled = computed(() => this.items().findIndex((i) => !i.disabled));
  private readonly place = computed<Element | { x: number; y: number } | undefined>(() => {
    const anchor = this.openTrigger() ?? this.anchor();
    return anchor instanceof ElementRef ? anchor.nativeElement : anchor;
  });
  protected readonly anchorElement = computed(() => {
    const place = this.place();
    return place instanceof HTMLElement ? place : undefined;
  });
  private readonly position = viewChild<ElementRef<HTMLElement>>('position');

  constructor() {
    const injector = inject(Injector);
    inject(DestroyRef).onDestroy(
      inject(PnMenuHold).register({
        opensFrom: (el) =>
          this.anchorElement() === el || this.triggers().includes(el as HTMLElement),
      }),
    );
    effect((onCleanup) => {
      if (!this.shown()) return;
      const placed = afterNextRender(() => this.placeMenu(), { injector });
      // The trigger hides under the menu and comes back when the menu shrinks into it.
      const trigger = this.anchorElement();
      trigger?.classList.add('pn-menu-anchor-open');
      onCleanup(() => {
        placed.destroy();
        trigger?.classList.remove('pn-menu-anchor-open');
      });
    });
  }

  /** Closes a menu opened by its trigger and emits `closed`; with `open` the app closes it. */
  close(): void {
    this.openTrigger.set(null);
    this.closed.emit();
  }

  protected pick(item: PnMenuItem): void {
    item.onSelect?.();
    this.close();
  }

  protected key(e: KeyboardEvent): void {
    const menu = e.currentTarget as HTMLElement;
    const entries = Array.from(
      menu.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)'),
    );
    const current = entries.indexOf(menu.ownerDocument.activeElement as HTMLElement);
    let next: number;
    switch (e.key) {
      case 'ArrowDown':
        next = (current + 1) % entries.length;
        break;
      case 'ArrowUp':
        next = current <= 0 ? entries.length - 1 : current - 1;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = entries.length - 1;
        break;
      case 'Tab':
        // In place Tab moves on; a presented menu closes, the focus goes back to the trigger.
        if (!this.presented()) return;
        e.preventDefault();
        this.close();
        return;
      case 'Escape':
        e.preventDefault();
        e.stopPropagation();
        this.close();
        return;
      default:
        return;
    }
    e.preventDefault();
    entries[next]?.focus();
  }

  /**
   * The menu lies over its trigger (in an IconGroup over the whole group), opens upwards when there is no room below
   * and stays in the window. The custom properties are the start shape: exactly the trigger. Port of `MenuLayer`.
   */
  private placeMenu(): void {
    const el = this.position()?.nativeElement;
    const view = el?.ownerDocument.defaultView;
    if (!el || !view) return;
    const margin = 8;
    // Without the scrollbar, whose room components.css always reserves; `innerWidth` includes it.
    const windowWidth = el.ownerDocument.documentElement.clientWidth || view.innerWidth;
    const place = this.place();
    const trigger = place instanceof Element ? place : null;
    const box =
      place instanceof Element
        ? place.getBoundingClientRect()
        : pointBox(place, margin, windowWidth);
    const group = trigger?.closest('.pn-icgroup')?.getBoundingClientRect() ?? box;
    const width = el.offsetWidth;
    const height = el.offsetHeight;
    const start = this.align() === 'start';
    const left = Math.max(
      margin,
      Math.min(start ? group.left : group.right - width, windowWidth - width - margin),
    );
    const up = group.top + height > view.innerHeight - margin && group.bottom - height >= margin;
    const top = up ? group.bottom - height : Math.max(margin, group.top);
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    el.style.setProperty(
      '--pn-menu-origin',
      `${up ? 'bottom' : 'top'} ${start ? 'left' : 'right'}`,
    );

    const fromWidth = trigger ? Math.min(width, box.right - box.left) : 24;
    const fromHeight = trigger ? Math.min(height, box.bottom - box.top) : 24;
    const l = Math.max(0, Math.min(width - fromWidth, box.left - left));
    const r = Math.max(0, width - fromWidth - l);
    const t = trigger
      ? Math.max(0, Math.min(height - fromHeight, box.top - top))
      : up
        ? height - fromHeight
        : 0;
    const b = Math.max(0, height - fromHeight - t);
    const rad = fromHeight / 2;
    for (const [name, value] of Object.entries({ t, r, b, l, rad })) {
      el.style.setProperty(`--pn-m${name}`, `${value}px`);
    }
    el.style.setProperty('--pn-menu-from', `inset(${t}px ${r}px ${b}px ${l}px round ${rad}px)`);
  }
}

/** Box of a point; without an anchor the menu sits in the top corner. */
function pointBox(
  point: { x: number; y: number } | undefined,
  margin: number,
  windowWidth: number,
): Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'> {
  return point
    ? { left: point.x, right: point.x, top: point.y, bottom: point.y }
    : { left: margin, right: windowWidth - margin, top: margin, bottom: margin };
}

/** Opens a menu from its trigger: `<button pnIconButton icon="more" label="More actions" [pnMenuTrigger]="menu"></button>`. */
@Directive({
  selector: '[pnMenuTrigger]',
  standalone: true,
  host: {
    'aria-haspopup': 'menu',
    '[attr.aria-expanded]': 'expanded()',
    '(click)': 'toggle()',
  },
})
export class PnMenuTrigger {
  readonly pnMenuTrigger = input.required<PnMenu>();
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly expanded = computed(() => this.pnMenuTrigger().openTrigger() === this.element);

  constructor() {
    effect((onCleanup) => {
      const menu = this.pnMenuTrigger();
      menu.triggers.update((all) => [...all, this.element]);
      onCleanup(() => {
        menu.triggers.update((all) => all.filter((el) => el !== this.element));
        menu.openTrigger.update((el) => (el === this.element ? null : el));
      });
    });
  }

  protected toggle(): void {
    if (this.expanded()) this.pnMenuTrigger().close();
    else this.pnMenuTrigger().openTrigger.set(this.element);
  }
}
