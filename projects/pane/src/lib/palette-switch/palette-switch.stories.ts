import { type Meta, type StoryObj } from '@storybook/angular';
import { PnPaletteSwitch } from './palette-switch.component';

const meta: Meta<PnPaletteSwitch> = {
  title: 'Components/PaletteSwitch',
  component: PnPaletteSwitch,
  parameters: {
    docs: {
      description: {
        component:
          'Setting for the soft data colours: `<pn-palette-switch header="Appearance" storageKey="pane-palette" />`. Sets `data-palette="soft"` on `<html>`. The soft colours are below 3:1, so the note about the contrast always shows. Together with the accent: AppearanceSettings.',
      },
    },
  },
};
export default meta;

/** Off and on, each in a region with its palette. `apply` is off, so that the toolbar keeps control of `<html>`. */
export const Overview: StoryObj<PnPaletteSwitch> = {
  render: () => ({
    styles: [
      `.ov { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-6); max-width: 480px; color: var(--ink); }`,
    ],
    template: `<div class="ov">
      <pn-palette-switch header="Appearance" value="standard" apply="false" />
      <section data-palette="soft">
        <pn-palette-switch header="Own title" title="Calmer charts" value="soft" apply="false" />
      </section>
    </div>`,
  }),
};
