import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { PnI18n } from '@manni2805/pane/core';
import { PnIconButton } from '@manni2805/pane/icon-button';
import {
  PnHideEmpty,
  PnLayer,
  PnModal,
  openAttribute,
  presence,
} from '@manni2805/pane/internal/overlay';
import { glassClass } from '@manni2805/pane/internal/util';
import { PnSheetReserve } from './sheet-reserve.directive';

let nextId = 0;

/**
 * Pane `Sheet`: `<pn-sheet title="Edit booking" [open]="open()" (closed)="open.set(false)">…</pn-sheet>`.
 * With `open` it presents itself on the body with scrim, motion and scroll lock; without `open` it renders in place.
 * `closed` asks to close (close button, Escape, tap outside, swipe); the app sets `open` to false.
 * Buttons at the bottom edge go into the `pnActions` slot; the sheet keeps a focused field above them. Content is
 * created also while the sheet is closed; put it into `@if` or use `PnSheet.open()` when that costs too much.
 */
@Component({
  selector: 'pn-sheet',
  standalone: true,
  imports: [NgTemplateOutlet, PnHideEmpty, PnIconButton, PnLayer, PnModal, PnSheetReserve],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // A static `title` would otherwise stay on the host as a native tooltip.
  host: { '[attr.title]': 'null' },
  template: `<ng-template #content>
      <div
        #panel
        pnSheetReserve
        tabindex="-1"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="titleId"
        [class]="classes"
        [pnModal]="presented() ? phase() : undefined"
        [autoFocus]="autoFocus()"
        (dismiss)="closed.emit()"
      >
        <div
          class="pn-sheet-grabzone"
          (pointerdown)="down($event)"
          (pointermove)="move($event)"
          (pointerup)="up()"
          (pointercancel)="up()"
        >
          <div class="pn-sheet-grab" aria-hidden="true"></div>
        </div>
        <div class="pn-sheet-head">
          <h2 class="pn-sheet-title" [id]="titleId">
            {{ title() }}<ng-content select="[pnTitle]" />
          </h2>
          <button
            pnIconButton
            icon="close"
            [label]="i18n.texts().close"
            (click)="closed.emit()"
          ></button>
        </div>
        <ng-content />
        <div class="pn-sheet-actions" pnHideEmpty><ng-content select="[pnActions]" /></div>
      </div>
    </ng-template>
    @if (!presented()) {
      <ng-container [ngTemplateOutlet]="content" />
    } @else if (phase() !== 'out') {
      <div pnLayer="sheet" [phase]="phase()" (scrimClick)="closed.emit()">
        <ng-container [ngTemplateOutlet]="content" />
      </div>
    }`,
})
export class PnSheetComponent {
  /** Plain text; rich content goes into the `pnTitle` slot. */
  readonly title = input<string>();
  readonly open = input<boolean | undefined, unknown>(undefined, { transform: openAttribute });
  /** Off for previews: the focus stays where it is. */
  readonly autoFocus = input(true, { transform: booleanAttribute });
  readonly closed = output();

  protected readonly i18n = inject(PnI18n);
  protected readonly titleId = `pn-sheet-${++nextId}-title`;
  protected readonly classes = `pn-sheet ${glassClass('thick')} pn-float`;
  protected readonly presented = computed(() => this.open() !== undefined);
  protected readonly phase = presence(() => !!this.open());

  private readonly injector = inject(Injector);
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private drag: { y: number; time: number; distance: number } | null = null;

  protected down(e: PointerEvent): void {
    if (!this.presented()) return;
    this.drag = { y: e.clientY, time: Date.now(), distance: 0 };
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // The pointer is already gone; pulling still works on the grabber.
    }
    this.panel()?.nativeElement.classList.add('pn-dragging');
  }

  protected move(e: PointerEvent): void {
    if (!this.drag) return;
    this.drag.distance = Math.max(0, e.clientY - this.drag.y);
    this.pull(this.drag.distance);
  }

  protected up(): void {
    const drag = this.drag;
    this.drag = null;
    if (!drag) return;
    this.panel()?.nativeElement.classList.remove('pn-dragging');
    const speed = drag.distance / Math.max(1, Date.now() - drag.time); // px per ms
    if (drag.distance > 120 || speed > 0.6) {
      this.closed.emit();
      // Only after the exit motion has started from where the finger left it, or the app kept the sheet open.
      afterNextRender(() => this.pull(0), { injector: this.injector });
    } else {
      this.pull(0);
    }
  }

  /** The glass follows the finger and stretches a little along the pull. */
  private pull(distance: number): void {
    const style = this.panel()?.nativeElement.style;
    style?.setProperty('--pn-drag', `${distance}px`);
    style?.setProperty('--pn-stretch', Math.min(distance / 900, 0.05).toFixed(4));
  }
}
