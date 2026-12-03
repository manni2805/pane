import { type Meta, type StoryObj } from '@storybook/angular';
import { PnGlass } from './glass.component';

const meta: Meta<PnGlass> = {
  title: 'Components/Glass',
  component: PnGlass,
  parameters: {
    docs: {
      description: {
        component:
          'Glass surface for elements that float above the content: `<pn-glass material="thick" radius="lg" floating>…</pn-glass>` or, on a native element, `<nav pnGlass aria-label="…">`. Never for content itself and never glass on glass.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnGlass>;

/** The three materials over content, a floating one, and glass on a native element. */
export const Overview: Story = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-5); max-width: 420px; color: var(--ink); }
       .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
       .ov-label { width: 100%; color: var(--ink-muted); }
       .ov-stage { display: grid; gap: var(--space-4); padding: var(--space-5); border-radius: var(--radius-lg); background: repeating-linear-gradient(135deg, var(--accent-tint) 0 24px, var(--surface-2) 24px 48px); }
       .ov-glass { padding: var(--space-3) var(--space-4); }`,
    ],
    template: `<div class="ov">
      <div class="ov-stage">
        <pn-glass class="ov-glass" material="thin" radius="pill">thin</pn-glass>
        <pn-glass class="ov-glass" radius="md">regular</pn-glass>
        <pn-glass class="ov-glass" material="thick" radius="lg">thick</pn-glass>
        <pn-glass class="ov-glass" material="thick" radius="xl" floating>thick, floating</pn-glass>
        <nav pnGlass class="ov-glass" radius="pill" floating aria-label="Tools">nav pnGlass</nav>
      </div>
    </div>`,
  }),
};
