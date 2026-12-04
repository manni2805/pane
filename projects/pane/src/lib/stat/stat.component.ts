import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
  viewChild,
  type AfterContentChecked,
  type TemplateRef,
} from '@angular/core';
import { PnAmount } from '../amount/amount.component';
import { PnBadge } from '../badge/badge.component';
import { projected } from '../util/projected';

export type PnStatDeltaTone = 'neutral' | 'success' | 'warning' | 'danger';

/**
 * Pane `Stat`, a key-figure card with one number, its name and optionally the change:
 *
 * ```html
 * <pn-stat label="Expenses" hint="in November" deltaTone="success">
 *   <span pnValue>{{ expenses() }}</span>
 *   <span pnDelta>12% less</span>
 * </pn-stat>
 * ```
 *
 * The value is fully formatted. A plain string in an `<ng-container>`, `<span>` or `<div>` is set in `Amount`;
 * any other element, nested markup or further attributes (class, directive …) stay as they are – put a
 * `<pn-amount>` into it if needed. A listener alone cannot be detected: use a `<button>` for an action.
 * `deltaTone` says whether the change is good, not whether it goes up.
 */
@Component({
  selector: 'pn-stat',
  standalone: true,
  imports: [NgTemplateOutlet, PnAmount, PnBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // The reference is a <div>; a custom element is inline by default.
  styles: 'pn-stat:where(:not([hidden])) { display: block; }',
  host: { class: 'pn-card pn-stat' },
  template: `<ng-template #valueSlot><ng-content select="[pnValue]" /></ng-template>
    <ng-template #deltaSlot><ng-content select="[pnDelta]" /></ng-template>
    <ng-template #hintSlot><ng-content select="[pnHint]" /></ng-template>
    <div class="pn-stat-label">{{ label() }}<ng-content select="[pnLabel]" /></div>
    <div class="pn-stat-value">
      @if (value.plain()) {
        <pn-amount [value]="value.text()" />
      } @else {
        <ng-container [ngTemplateOutlet]="valueSlot" />
      }
    </div>
    @if (delta.present() || hint() || hintContent.present()) {
      <div class="pn-stat-foot">
        @if (delta.present()) {
          <pn-badge [tone]="deltaTone()"><ng-container [ngTemplateOutlet]="deltaSlot" /></pn-badge>
        }
        @if (hint() || hintContent.present()) {
          <span class="pn-stat-hint"
            >{{ hint() }}<ng-container [ngTemplateOutlet]="hintSlot"
          /></span>
        }
      </div>
    }`,
})
export class PnStat implements AfterContentChecked {
  /** Name of the number; markup goes into the `pnLabel` slot. */
  readonly label = input<string>();
  readonly deltaTone = input<PnStatDeltaTone>('neutral');
  /** Period or comparison; markup goes into the `pnHint` slot. */
  readonly hint = input<string>();

  private readonly valueSlot = viewChild<TemplateRef<unknown>>('valueSlot');
  private readonly deltaSlot = viewChild<TemplateRef<unknown>>('deltaSlot');
  private readonly hintSlot = viewChild<TemplateRef<unknown>>('hintSlot');
  protected readonly value = projected(this.valueSlot);
  protected readonly delta = projected(this.deltaSlot);
  protected readonly hintContent = projected(this.hintSlot);

  ngAfterContentChecked(): void {
    this.value.read();
    this.delta.read();
    this.hintContent.read();
  }
}
