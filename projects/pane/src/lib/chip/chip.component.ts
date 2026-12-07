import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import type { IconName } from '../../icons/pane-icons';
import { PnIcon } from '../icon/icon.component';
import { glassClass } from '../util/glass';
import { playOnce } from '../util/play-once';

/**
 * Pane `Chip`, a toggleable filter of thin glass: `<pn-chip icon="heart" [(selected)]="on">Favourites</pn-chip>` and as
 * a form field. A custom svg goes into the `pnIcon` slot. Selected chips are inverted (aria-pressed).
 * The host is `display: contents`, so that the native `<button>` is the item of the scrolling row.
 * Markup as `Chip` in components/bundle.js; the chip pops once after a click (pn-chip-pop).
 */
@Component({
  selector: 'pn-chip',
  standalone: true,
  imports: [PnIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PnChip), multi: true }],
  host: { style: 'display: contents' },
  template: `<button
    type="button"
    [class]="classes"
    [class.pn-chip-pop]="pop.active()"
    [attr.aria-pressed]="selected()"
    [disabled]="isDisabled()"
    (click)="toggle()"
    (blur)="onTouched()"
  >
    @if (icon()) {
      <pn-icon [name]="icon()!" [size]="16" />
    }
    <ng-content select="[pnIcon]" />
    <span class="pn-chip-label"><ng-content /></span>
  </button>`,
})
export class PnChip implements ControlValueAccessor {
  readonly selected = model(false);
  /** A built-in `IconName` or an app icon from `PN_ICONS` (as `PnIcon.name`). */
  readonly icon = input<IconName | (string & {})>();
  protected readonly classes = `pn-chip ${glassClass('thin')}`;
  protected readonly isDisabled = signal(false);
  protected readonly pop = playOnce(520);
  private onChange: (v: boolean) => void = () => {};
  protected onTouched: () => void = () => {};

  protected toggle(): void {
    const on = !this.selected();
    this.pop.play();
    this.selected.set(on);
    this.onChange(on);
  }
  /** `null` (e.g. after `reset()` of a nullable control) is not selected. */
  writeValue(v: boolean | null): void {
    this.selected.set(!!v);
  }
  registerOnChange(fn: (v: boolean) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(d: boolean): void {
    this.isDisabled.set(d);
  }
}
