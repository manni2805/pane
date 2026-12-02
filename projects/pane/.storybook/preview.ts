import { DestroyRef, inject, provideEnvironmentInitializer } from '@angular/core';
import { applicationConfig, type Decorator, type Preview } from '@storybook/angular';
import { PnI18n } from '../src/lib/i18n/pn-i18n';
import { DEFAULT_GLOBALS, applyGlobals, type PaneGlobals } from './globals';

/** Sets the toolbar globals on <html> before every story renders. */
const withPaneGlobals: Decorator = (story, context) => {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyGlobals(document.documentElement, context.globals as Partial<PaneGlobals>, prefersDark);
  return story();
};

/** Keeps PnI18n in step with <html lang>, which the language toolbar switches. */
function followDocumentLanguage(): void {
  const i18n = inject(PnI18n);
  const root = document.documentElement;
  const sync = () => {
    const lang = root.lang.toLowerCase().startsWith('de') ? 'de' : 'en';
    if (i18n.lang() !== lang) i18n.setLang(lang);
  };
  sync();
  const observer = new MutationObserver(sync);
  observer.observe(root, { attributes: true, attributeFilter: ['lang'] });
  inject(DestroyRef).onDestroy(() => observer.disconnect());
}

type ToolbarIcon = NonNullable<
  NonNullable<NonNullable<Preview['globalTypes']>[string]['toolbar']>['icon']
>;

const toolbar = (title: string, icon: ToolbarIcon, items: { value: string; title: string }[]) => ({
  description: title,
  toolbar: { title, icon, items, dynamicTitle: true },
});

const preview: Preview = {
  decorators: [
    withPaneGlobals,
    applicationConfig({ providers: [provideEnvironmentInitializer(followDocumentLanguage)] }),
  ],
  globalTypes: {
    theme: toolbar('Theme', 'contrast', [
      { value: 'system', title: 'System' },
      { value: 'light', title: 'Light' },
      { value: 'dark', title: 'Dark' },
    ]),
    accent: toolbar('Accent', 'paintbrush', [
      { value: 'petrol', title: 'Petrol' },
      { value: 'blue', title: 'Blue' },
      { value: 'violet', title: 'Violet' },
      { value: 'berry', title: 'Berry' },
    ]),
    palette: toolbar('Chart colours', 'graphbar', [
      { value: 'default', title: 'Default' },
      { value: 'soft', title: 'Soft' },
    ]),
    density: toolbar('Density', 'component', [
      { value: 'regular', title: 'Regular' },
      { value: 'auto', title: 'Auto (fine pointer)' },
      { value: 'compact', title: 'Compact' },
    ]),
    lang: toolbar('Language', 'globe', [
      { value: 'de', title: 'Deutsch' },
      { value: 'en', title: 'English' },
    ]),
    motion: toolbar('Motion', 'transfer', [
      { value: 'full', title: 'Full motion' },
      { value: 'reduce', title: 'Reduced motion' },
    ]),
  },
  initialGlobals: {
    ...DEFAULT_GLOBALS,
    viewport: { value: 'phone', isRotated: false },
  },
  parameters: {
    layout: 'padded',
    backgrounds: { disable: true },
    viewport: {
      options: {
        small: {
          name: 'Small phone (320)',
          styles: { width: '320px', height: '640px' },
          type: 'mobile',
        },
        phone: { name: 'Phone (390)', styles: { width: '390px', height: '844px' }, type: 'mobile' },
        tablet: {
          name: 'Tablet (900)',
          styles: { width: '900px', height: '1100px' },
          type: 'tablet',
        },
        desktop: {
          name: 'Desktop (1440)',
          styles: { width: '1440px', height: '900px' },
          type: 'desktop',
        },
      },
    },
    // The a11y panel runs axe in every story while developing. CI fails on violations through
    // e2e/storybook.spec.ts (accessibility policy); 'error' marks them as failures in the panel.
    a11y: { test: 'error' },
  },
};

export default preview;
