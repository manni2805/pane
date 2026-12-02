// Vitest configuration for the cross-platform Node scripts in tools/ and the Storybook helpers.
// The library itself is tested through the Angular builder (`ng test`).
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tools/**/*.spec.mjs', 'projects/pane/.storybook/**/*.spec.ts'],
    environment: 'node',
  },
});
