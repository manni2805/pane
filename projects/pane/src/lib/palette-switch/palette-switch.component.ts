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
import { PnI18n } from '../i18n/pn-i18n';
import { PnListRow } from '../list-row/list-row.component';
import { PnList } from '../list/list.component';
import { PnSwitch } from '../switch/switch.component';
import { rootSetting } from '../util/root-setting';
import { PnPaletteDots } from './palette-dots.component';

/** Data colours of the charts: high contrast (default) or calmer ones that the user turns on. */
export type PnPalette = 'standard' | 'soft';

/**
 * Pane `PaletteSwitch`: the setting for the soft data colours, `<pn-palette-switch storageKey="pane-palette" />` in the
 * group “Appearance” of the settings. It sets `data-palette="soft"` on `<html>` and removes it again. Without a value
 * it starts with the attribute, then the storage, then `defaultValue`; `valueChange` reports only choices of the user.
 * Markup as `PaletteSwitch` in components/bundle.js on the host.
 */
@Component({
  selector: 'pn-palette-switch',
  standalone: true,
  imports: [PnList, PnListRow, PnPaletteDots, PnSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // `title` is an input; as an attribute it would also show the native tooltip.
  host: { class: 'pn-palette', '[attr.title]': 'null' },
  styles: ':where(pn-palette-switch:not([hidden])) { display: block; }',
  template: `<pn-list [header]="header()">
    <ng-content select="[pnHeader]" ngProjectAs="[pnHeader]" />
    <pn-list-row [title]="name()" icon="eye">
      <ng-container ngProjectAs="[pnSubtitle]"
        >{{ texts().lowerContrast }}<span pnPaletteDots></span
      ></ng-container>
      <pn-switch
        pnTrailing
        [label]="name()"
        [checked]="current() === 'soft'"
        (checkedChange)="value.set($event ? 'soft' : 'standard')"
      />
    </pn-list-row>
  </pn-list>`,
})
export class PnPaletteSwitch {
  readonly value = model<PnPalette>();
  /** Start value when neither `<html>` nor the storage has one. */
  readonly defaultValue = input<PnPalette>();
  /** Key in the localStorage that keeps the choice, e.g. `pane-palette`. */
  readonly storageKey = input<string>();
  /** Header of the group; rich content goes into the slot `pnHeader`. */
  readonly header = input<string>();
  /** Name of the setting, default “Softer chart colours”. */
  readonly title = input<string>();
  /** `false` only reports the choice and leaves the attribute and the storage to the app. */
  readonly apply = input(true, { transform: booleanAttribute });

  protected readonly texts = inject(PnI18n).texts;
  protected readonly name = computed(() => this.title() || this.texts().softerChartColours);
  protected readonly current = rootSetting<PnPalette>({
    attribute: 'data-palette',
    values: ['standard', 'soft'],
    value: this.value,
    start: this.defaultValue,
    key: this.storageKey,
    apply: this.apply,
  });
}
