import type { Meta, StoryObj } from '@storybook/angular';
import { PnAmount } from './amount.component';

const meta: Meta<PnAmount> = {
  title: 'Components/Amount',
  component: PnAmount,
  parameters: {
    docs: {
      description: {
        component:
          'Large money amount with quieter cents: `<pn-amount>€12,200.67</pn-amount>` or `<pn-amount [value]="balance()" />`. Pass the fully formatted string. Without `decimal` the separator follows the language. Only for large numbers; amounts in lists, tables and fields stay plain text.',
      },
    },
  },
};
export default meta;

/** English and German amounts, a coloured amount, strings without cents, and the separator of the toolbar language. */
export const Overview: StoryObj<PnAmount> = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-5); color: var(--ink); }
       .ov-item { display: grid; gap: var(--space-1); }
       .ov-label { color: var(--ink-muted); }
       .ov-success { color: var(--success); }`,
    ],
    template: `<div class="ov">
      <div class="ov-item">
        <span class="ov-label t-caption">decimal “.”</span>
        <span class="t-numeral"><pn-amount decimal=".">€12,200.67</pn-amount></span>
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">decimal “,”</span>
        <span class="t-numeral"><pn-amount decimal="," value="12.200,67 €" /></span>
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">coloured by the parent</span>
        <span class="t-numeral ov-success"><pn-amount decimal=".">+€150.00</pn-amount></span>
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">without cents: unchanged</span>
        <span class="t-numeral"><pn-amount value="€12,200" /></span>
        <span class="t-numeral"><pn-amount value="62%" /></span>
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">separator of the language: one of the two has quieter cents</span>
        <span class="t-numeral"><pn-amount value="€99.95" /></span>
        <span class="t-numeral"><pn-amount value="99,95 €" /></span>
      </div>
    </div>`,
  }),
};
