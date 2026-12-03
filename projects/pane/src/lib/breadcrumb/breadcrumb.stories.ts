import type { Meta, StoryObj } from '@storybook/angular';
import { PnBreadcrumb } from './breadcrumb.component';

const meta: Meta<PnBreadcrumb> = {
  title: 'Components/Breadcrumb',
  component: PnBreadcrumb,
  parameters: {
    docs: {
      description: {
        component:
          'Path through deep hierarchies on desktop, from three levels: `<pn-breadcrumb [items]="path" />`. Entries with `href` are links, with only `onClick` buttons; the last one is the current page. The row stays on one line: labels are cut from about 200px, and the front levels shrink first. On phones the back button of the NavBar is the path.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<PnBreadcrumb>;

/** Links and buttons, a level without target, a long path in a narrow column. */
export const Overview: Story = {
  render: () => ({
    props: {
      path: [
        { label: 'Clients', href: '#clients' },
        { label: 'Northwind', href: '#northwind' },
        { label: 'Invoice 12' },
      ],
      mixed: [
        { label: 'Files', onClick: () => undefined },
        { label: 'Archive' },
        { label: 'Contracts', onClick: () => undefined },
        { label: 'Rental agreement' },
      ],
      long: [
        { label: 'Documents', href: '#documents' },
        { label: 'Insurance and provision', href: '#insurance' },
        { label: 'Correspondence of the last years', href: '#letters' },
        { label: 'Annual statement with all attachments' },
      ],
    },
    styles: [
      `.ov { display: grid; gap: var(--space-6); grid-template-columns: minmax(0, 1fr); color: var(--ink); }
       .ov-item { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); }
       .ov-label { color: var(--ink-muted); }
       .ov-narrow { max-width: 340px; }`,
    ],
    template: `<div class="ov">
      <div class="ov-item">
        <span class="ov-label t-caption">links</span>
        <pn-breadcrumb [items]="path" />
      </div>
      <div class="ov-item">
        <span class="ov-label t-caption">buttons and a level without target</span>
        <pn-breadcrumb [items]="mixed" label="Path of the file" />
      </div>
      <div class="ov-item ov-narrow">
        <span class="ov-label t-caption">little space – the front levels shrink first</span>
        <pn-breadcrumb [items]="long" label="Long path" />
      </div>
    </div>`,
  }),
};
