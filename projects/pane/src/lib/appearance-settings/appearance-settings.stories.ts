import { type Meta, type StoryObj } from '@storybook/angular';
import { PnAppearanceSettings } from './appearance-settings.component';

const meta: Meta<PnAppearanceSettings> = {
  title: 'Components/AppearanceSettings',
  component: PnAppearanceSettings,
  parameters: {
    docs: {
      description: {
        component:
          'Accent colour and softer chart colours in one list group: `<pn-appearance-settings header="Appearance" accentKey="pane-accent" paletteKey="pane-palette" />`. Sets `data-accent` and `data-palette` on `<html>`. Only the user chooses; petrol and the high-contrast colours are the default. `accents` shows a selection.',
      },
    },
  },
};
export default meta;

/**
 * The default, and a selection of accents with the soft colours in a region with the same attributes. `apply` is off,
 * so that the toolbar keeps control of `<html>`.
 */
export const Overview: StoryObj<PnAppearanceSettings> = {
  render: () => ({
    styles: [
      `.ov { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-6); max-width: 480px; color: var(--ink); }`,
    ],
    template: `<div class="ov">
      <pn-appearance-settings header="Appearance" accent="petrol" palette="standard" apply="false" />
      <section data-accent="berry" data-palette="soft">
        <pn-appearance-settings
          header="Selection of accents"
          title="Colour"
          [accents]="['petrol', 'berry']"
          accent="berry"
          palette="soft"
          apply="false"
        />
      </section>
    </div>`,
  }),
};
