import type { Meta, StoryObj } from '@storybook/angular';
import tokens from '../../styles/tokens.json';

interface Token {
  name: string;
  value: string;
  usage?: string;
}

const groups = (['spacing', 'radius', 'size', 'layer'] as const).map((key) => ({
  key,
  tokens: (tokens[key].tokens as Token[]).map(({ name, value, usage }) => ({
    name,
    value,
    usage: usage ?? '',
  })),
}));

const meta: Meta = {
  title: 'Foundations/Scales',
  parameters: {
    docs: {
      description: {
        component:
          'The theme-independent scales of `tokens.json`: spacing, radius, sizes and layers.',
      },
    },
  },
};
export default meta;

export const Scales: StoryObj = {
  render: () => ({
    props: { groups },
    styles: [
      `.sc { color: var(--ink); }
       .sc table { width: 100%; border-collapse: collapse; background: var(--surface); border-radius: var(--radius-md); margin-bottom: var(--space-6); }
       .sc th, .sc td { text-align: left; padding: var(--space-2) var(--space-3); border-bottom: 1px solid var(--separator); vertical-align: top; }
       .sc code { font-family: var(--font-mono); }
       .sc-usage { color: var(--ink-muted); }
       .sc-bar { display: block; height: 12px; background: var(--accent); border-radius: 2px; }
       .sc-box { display: block; width: 44px; height: 44px; background: var(--accent-tint); box-shadow: inset 0 0 0 1px var(--outline); }`,
    ],
    template: `<div class="sc">
      @for (g of groups; track g.key) {
        <table class="t-footnote">
          <caption class="t-headline" style="text-align: left; padding-bottom: var(--space-2)">{{ g.key }}</caption>
          <thead><tr><th scope="col">Token</th><th scope="col">Value</th><th scope="col">Example</th><th scope="col">Usage</th></tr></thead>
          <tbody>
            @for (t of g.tokens; track t.name) {
              <tr>
                <td><code>{{ t.name }}</code></td>
                <td><code>{{ t.value }}</code></td>
                <td>
                  @if (g.key === 'spacing') { <span class="sc-bar" [style.width]="t.value"></span> }
                  @if (g.key === 'radius') { <span class="sc-box" [style.border-radius]="t.value"></span> }
                </td>
                <td class="sc-usage">{{ t.usage }}</td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>`,
  }),
};
