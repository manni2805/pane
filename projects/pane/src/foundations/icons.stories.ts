import type { Meta, StoryObj } from '@storybook/angular';
import { PN_ICON_PATHS } from '../icons/pane-icons';
import { PnIcon } from '../lib/icon/icon.component';

const names = Object.keys(PN_ICON_PATHS);

const meta: Meta = {
  title: 'Foundations/Icons',
  parameters: {
    docs: {
      description: {
        component: `All ${names.length} icons of Pane (24 × 24, stroke 1.75). Use them with \`<pn-icon name="…" />\`.`,
      },
    },
  },
};
export default meta;

export const Icons: StoryObj = {
  render: () => ({
    props: { names },
    moduleMetadata: { imports: [PnIcon] },
    styles: [
      `.ic { display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: var(--space-2); margin: 0; padding: 0; list-style: none; }
       .ic li { display: flex; flex-direction: column; align-items: center; gap: var(--space-2); padding: var(--space-3) var(--space-2); background: var(--surface); border-radius: var(--radius-md); color: var(--ink); }
       .ic-name { font-family: var(--font-mono); color: var(--ink-muted); text-align: center; overflow-wrap: anywhere; }`,
    ],
    template: `<ul class="ic">
      @for (n of names; track n) {
        <li><pn-icon [name]="n" /><span class="ic-name t-caption">{{ n }}</span></li>
      }
    </ul>`,
  }),
};
