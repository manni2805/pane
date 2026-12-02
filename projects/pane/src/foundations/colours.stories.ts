import type { Meta, StoryObj } from '@storybook/angular';
import tokens from '../../styles/tokens.json';

interface ColourToken {
  name: string;
  usage?: string;
}

const colours = (tokens.color.tokens as ColourToken[]).map(({ name, usage }) => ({
  name,
  usage: usage ?? '',
}));

const meta: Meta = {
  title: 'Foundations/Colours',
  parameters: {
    docs: {
      description: {
        component:
          'All colour tokens of `tokens.json`. Switch theme, accent and chart colours in the toolbar; the swatches show the value of the active combination.',
      },
    },
  },
};
export default meta;

export const Colours: StoryObj = {
  render: () => ({
    props: { colours },
    styles: [
      `.sw-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: var(--space-3); margin: 0; padding: 0; list-style: none; }
       .sw { display: flex; gap: var(--space-3); align-items: flex-start; background: var(--surface); border-radius: var(--radius-md); padding: var(--space-3); box-shadow: var(--shadow-card); }
       .sw-chip { flex: none; width: 44px; height: 44px; border-radius: var(--radius-xs); box-shadow: inset 0 0 0 1px var(--separator); }
       .sw-name { font-family: var(--font-mono); color: var(--ink); }
       .sw-usage { color: var(--ink-muted); margin: var(--space-1) 0 0; }`,
    ],
    template: `<ul class="sw-grid">
      @for (c of colours; track c.name) {
        <li class="sw">
          <span class="sw-chip" [style.background]="'var(--' + c.name + ')'"></span>
          <span>
            <span class="sw-name t-footnote">{{ c.name }}</span>
            <p class="sw-usage t-caption">{{ c.usage }}</p>
          </span>
        </li>
      }
    </ul>`,
  }),
};
