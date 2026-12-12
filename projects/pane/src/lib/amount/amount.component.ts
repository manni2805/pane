import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
  viewChild,
  type AfterContentChecked,
  type TemplateRef,
} from '@angular/core';
import { PnI18n } from '@manni2805/pane/core';
import { projected } from '@manni2805/pane/internal/util';

/** Whole part, then the two decimals with everything behind them (the currency). */
const CENTS = { ',': /^(.*\d)(,\d{2}\D*)$/, '.': /^(.*\d)(\.\d{2}\D*)$/ };

/**
 * Pane `Amount`: a large money amount with quieter cents, as content or as `value`:
 * `<pn-amount>{{ balance() }}</pn-amount>`, `<pn-amount [value]="balance()" />`. Pass the fully formatted
 * string; the content is plain text and comes before `value`. A string without cents stays unchanged.
 * Only for large numbers – amounts in lists, tables and fields stay plain text.
 */
@Component({
  selector: 'pn-amount',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'pn-amt', '[class.pn-amt-lg]': 'minor()' },
  // The containers keep whitespace out of the text: the amount is one continuous string.
  template: `<ng-template #content><ng-content /></ng-template>
    <ng-container>{{ major() }}</ng-container>
    @if (minor()) {
      <span class="pn-amt-minor">{{ minor() }}</span>
    }`,
})
export class PnAmount implements AfterContentChecked {
  readonly value = input<string | number>();
  /** Decimal separator; defaults to the language of `PnI18n`: “.” in English, “,” in German. */
  readonly decimal = input<',' | '.'>();
  /** @deprecated since specification 3.5.1 and ignored: there is only the large style. */
  readonly size = input<'lg'>();

  private readonly i18n = inject(PnI18n);
  private readonly contentTemplate = viewChild<TemplateRef<unknown>>('content');
  private readonly content = projected(this.contentTemplate);
  private readonly parts = computed(() => {
    const text = this.content.text() || String(this.value() ?? '');
    const decimal = this.decimal() ?? (this.i18n.lang() === 'en' ? '.' : ',');
    const match = CENTS[decimal].exec(text);
    return match ? { major: match[1], minor: match[2] } : { major: text, minor: '' };
  });
  protected readonly major = computed(() => this.parts().major);
  protected readonly minor = computed(() => this.parts().minor);

  ngAfterContentChecked(): void {
    this.content.read();
  }
}
