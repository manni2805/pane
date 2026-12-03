import type { Meta, StoryObj } from '@storybook/angular';
import { PnPagination } from './pagination.component';

const meta: Meta<PnPagination> = {
  title: 'Components/Pagination',
  component: PnPagination,
  parameters: {
    docs: {
      description: {
        component:
          'Pages of a Table or a long result list on desktop: `<pn-pagination [(page)]="page" [count]="12" />`, `space-4` below the table. First and last page stay visible; below 600px only the arrows with “Page 2 of 12” remain. On phones prefer a “Load more” button; with only one page leave it out.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnPagination>;

/** Interactive: every input. Not part of the screenshot suite – Overview shows the states. */
export const Playground: Story = {
  tags: ['skip-visual'],
  args: { page: 1, count: 12, siblings: 1 },
};

/** Start, middle and end, a short row without gaps, two siblings. */
export const Overview: Story = {
  render: () => ({
    styles: [
      `.ov { display: grid; gap: var(--space-5); justify-items: start; color: var(--ink); }
       .ov-item { display: grid; gap: var(--space-2); justify-items: start; }
       .ov-label { color: var(--ink-muted); }`,
    ],
    template: `<div class="ov">
      <div class="ov-item">
        <span class="ov-label t-caption">start</span>
        <pn-pagination [page]="1" [count]="12" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">middle</span>
        <pn-pagination [page]="6" [count]="12" label="Pages, middle" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">end</span>
        <pn-pagination [page]="12" [count]="12" label="Pages, end" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">few pages</span>
        <pn-pagination [page]="2" [count]="4" label="Pages, few" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">2 siblings</span>
        <pn-pagination [page]="20" [count]="128" [siblings]="2" label="Pages, two siblings" />
      </div>
    </div>`,
  }),
};
