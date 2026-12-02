import type { Meta, StoryObj } from '@storybook/angular';
import tokens from '../../styles/tokens.json';

interface TypeStyle {
  name: string;
  fontSize: string;
  lineHeight: string;
  fontWeight: number;
}

const styles = (tokens.type.groups as { styles: TypeStyle[] }[]).flatMap((group) => group.styles);

const meta: Meta = {
  title: 'Foundations/Typography',
  parameters: {
    docs: {
      description: {
        component:
          'The `.t-*` type styles of `tokens.css`, scaled by `--pn-text-scale`. Numerals use tabular figures.',
      },
    },
  },
};
export default meta;

export const Typography: StoryObj = {
  render: () => ({
    props: { styles },
    styles: [
      `.ty { display: grid; gap: var(--space-4); margin: 0; padding: 0; list-style: none; color: var(--ink); }
       .ty-meta { display: block; font-family: var(--font-mono); color: var(--ink-muted); }`,
    ],
    template: `<ul class="ty">
      @for (s of styles; track s.name) {
        <li>
          <span class="ty-meta t-caption">{{ s.name }} · {{ s.fontSize }}/{{ s.lineHeight }} · {{ s.fontWeight }}</span>
          <span [class]="'t-' + s.name">{{ s.name === 'numeral' ? '1.234,56 €' : 'Haushaltsbuch · Budget' }}</span>
        </li>
      }
    </ul>`,
  }),
};
