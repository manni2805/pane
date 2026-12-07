import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/** Internal: the six data colours in effect as dots, below the contrast note of PaletteSwitch and AppearanceSettings. */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- keeps the native <span> of the reference markup
  selector: 'span[pnPaletteDots]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'pn-palette-dots', 'aria-hidden': 'true' },
  template: `@for (n of colours; track n) {
    <span class="pn-palette-dot" [style.background]="'var(--data-' + n + ')'"></span>
  }`,
})
export class PnPaletteDots {
  protected readonly colours = [1, 2, 3, 4, 5, 6];
}
