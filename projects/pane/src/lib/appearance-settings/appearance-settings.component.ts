import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  viewChildren,
} from '@angular/core';
import { fieldId } from '../field/field-id';
import { PnI18n } from '../i18n/pn-i18n';
import { PnIcon } from '../icon/icon.component';
import { PnListRow } from '../list-row/list-row.component';
import { PnList } from '../list/list.component';
import { PnPaletteDots } from '../palette-switch/palette-dots.component';
import type { PnPalette } from '../palette-switch/palette-switch.component';
import { PnSwitch } from '../switch/switch.component';
import { rootSetting } from '../util/root-setting';

/** Accents of the design system; petrol is the default. */
export type PnAccent = 'petrol' | 'blue' | 'violet' | 'berry';

const ACCENTS: readonly [PnAccent, ...PnAccent[]] = ['petrol', 'blue', 'violet', 'berry'];

/**
 * Pane `AppearanceSettings`: accent colour and softer chart colours in one list group,
 * `<pn-appearance-settings header="Appearance" accentKey="pane-accent" paletteKey="pane-palette" />`. It sets
 * `data-accent` and `data-palette` on `<html>`. Without `accent` or `palette` it starts with the attribute, then the
 * storage, then `defaultAccent` or `defaultPalette`; `accentChange` and `paletteChange` report only choices of the user.
 * The dots are a radio group: one tab stop, the arrow keys, Home and End choose.
 * Markup as `AppearanceSettings` in components/bundle.js on the host.
 */
@Component({
  selector: 'pn-appearance-settings',
  standalone: true,
  imports: [PnIcon, PnList, PnListRow, PnPaletteDots, PnSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // `title` is an input; as an attribute it would also show the native tooltip.
  host: { class: 'pn-appearance', '[attr.title]': 'null' },
  styles: ':where(pn-appearance-settings:not([hidden])) { display: block; }',
  // The first row is no pn-list-row: the dots wrap onto a line of their own inside it (pn-accent-row).
  template: `<pn-list [header]="header()">
    <ng-content select="[pnHeader]" ngProjectAs="[pnHeader]" />
    <div class="pn-row-item" role="listitem">
      <div class="pn-row pn-accent-row" style="--pn-inset: 58px">
        <span class="pn-row-icon"><pn-icon name="settings" [size]="18" /></span>
        <span class="pn-row-text">
          <div class="pn-row-title" [id]="titleId">{{ title() || texts().accentColour }}</div>
          <div class="pn-row-sub">{{ names()[currentAccent()] }}</div>
        </span>
        <div class="pn-accent-group" role="radiogroup" [attr.aria-labelledby]="titleId">
          @for (a of shown(); track a; let i = $index) {
            <button
              #dot
              type="button"
              role="radio"
              class="pn-accent-opt"
              [attr.aria-checked]="a === currentAccent()"
              [attr.aria-label]="names()[a]"
              [tabIndex]="a === focusable() ? 0 : -1"
              (click)="accent.set(a)"
              (keydown)="key($event, i)"
            >
              <span class="pn-accent-dot" [style.--pn-accent-c]="'var(--accent-' + a + ')'"></span>
            </button>
          }
        </div>
      </div>
    </div>
    <pn-list-row [title]="texts().softerChartColours" icon="eye">
      <ng-container ngProjectAs="[pnSubtitle]"
        >{{ texts().lowerContrast }}<span pnPaletteDots></span
      ></ng-container>
      <pn-switch
        pnTrailing
        [label]="texts().softerChartColours"
        [checked]="currentPalette() === 'soft'"
        (checkedChange)="palette.set($event ? 'soft' : 'standard')"
      />
    </pn-list-row>
  </pn-list>`,
})
export class PnAppearanceSettings {
  readonly accent = model<PnAccent>();
  readonly palette = model<PnPalette>();
  /** Start value when neither `<html>` nor the storage has an accent. */
  readonly defaultAccent = input<PnAccent>();
  /** Start value when neither `<html>` nor the storage has a palette. */
  readonly defaultPalette = input<PnPalette>();
  /** Key in the localStorage that keeps the accent, e.g. `pane-accent`. */
  readonly accentKey = input<string>();
  /** Key in the localStorage that keeps the palette, e.g. `pane-palette`. */
  readonly paletteKey = input<string>();
  /** A selection of the accents, default all four. */
  readonly accents = input<readonly PnAccent[]>();
  /** Header of the group, e.g. “Appearance”; rich content goes into the slot `pnHeader`. */
  readonly header = input<string>();
  /** Name of the accent setting, default “Accent colour”. */
  readonly title = input<string>();
  /** `false` only reports the choices and leaves the attributes and the storage to the app. */
  readonly apply = input(true, { transform: booleanAttribute });

  protected readonly texts = inject(PnI18n).texts;
  protected readonly titleId = fieldId('pn-accent');
  private readonly dots = viewChildren<ElementRef<HTMLElement>>('dot');

  protected readonly currentAccent = rootSetting<PnAccent>({
    attribute: 'data-accent',
    values: ACCENTS,
    value: this.accent,
    start: this.defaultAccent,
    key: this.accentKey,
    apply: this.apply,
  });
  protected readonly currentPalette = rootSetting<PnPalette>({
    attribute: 'data-palette',
    values: ['standard', 'soft'],
    value: this.palette,
    start: this.defaultPalette,
    key: this.paletteKey,
    apply: this.apply,
  });

  protected readonly names = computed<Record<PnAccent, string>>(() => {
    const t = this.texts();
    return {
      petrol: t.accentPetrol,
      blue: t.accentBlue,
      violet: t.accentViolet,
      berry: t.accentBerry,
    };
  });
  protected readonly shown = computed<readonly PnAccent[]>(() => {
    const known = (this.accents() ?? []).filter((a) => ACCENTS.includes(a));
    return known.length ? known : ACCENTS;
  });
  /** The dot in the tab order: the chosen one, otherwise the first. */
  protected readonly focusable = computed(() =>
    this.shown().includes(this.currentAccent()) ? this.currentAccent() : this.shown()[0],
  );

  /** Moves from the focused dot, which is also right while the accent in effect is not shown. */
  protected key(e: KeyboardEvent, i: number): void {
    const accents = this.shown();
    const target: Record<string, number> = {
      ArrowRight: i + 1,
      ArrowDown: i + 1,
      ArrowLeft: i - 1,
      ArrowUp: i - 1,
      Home: 0,
      End: accents.length - 1,
    };
    const to = target[e.key];
    if (to === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const next = (to + accents.length) % accents.length;
    this.accent.set(accents[next]);
    this.dots()[next]?.nativeElement.focus();
  }
}
