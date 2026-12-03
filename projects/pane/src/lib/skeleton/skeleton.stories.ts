import { type Meta, type StoryObj } from '@storybook/angular';
import { PnSkeleton } from './skeleton.component';

const meta: Meta<PnSkeleton> = {
  title: 'Components/Skeleton',
  component: PnSkeleton,
  parameters: {
    docs: {
      description: {
        component:
          'Placeholder in the shape of the coming content. The loading area gets `aria-busy`; the placeholders are invisible to screen readers. Text lines have different widths. Show it only after about one second, on `surface` or `bg`.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnSkeleton>;

/** A loading row with circle and text lines on surface, and a block on bg. */
export const Overview: Story = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-5); max-width: 420px; color: var(--ink); }
       .ov-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
       .ov-label { width: 100%; color: var(--ink-muted); }
       .ov-card { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-4); border-radius: var(--radius-md); background: var(--surface); }
       .ov-lines { flex: 1; display: grid; gap: var(--space-2); }`,
    ],
    template: `<div class="ov">
      <div class="ov-card" aria-busy="true">
        <pn-skeleton variant="circle" />
        <div class="ov-lines">
          <pn-skeleton width="60%" />
          <pn-skeleton width="40%" />
        </div>
      </div>
      <div class="ov-lines" aria-busy="true">
        <pn-skeleton variant="block" height="140" />
        <pn-skeleton width="70%" height="16" />
        <pn-skeleton width="45%" />
      </div>
    </div>`,
  }),
};
