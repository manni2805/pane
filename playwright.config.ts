// Visual and accessibility tests against the static Storybook (docs/reference/storybook-plan.md).
// Screenshots depend on fonts and rendering, so they run only in the pinned Playwright container:
// `pnpm test:visual` locally (Docker) and the CI job "Visual and accessibility tests".
import { defineConfig, devices } from '@playwright/test';

const PORT = 6007;

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'test-results',
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: 0,
  reporter: process.env['CI'] ? [['list'], ['html', { open: 'never' }]] : 'list',
  expect: {
    toHaveScreenshot: {
      // A run with zero tolerance passed in the pinned container, so the limits can be tight. The
      // default colour threshold (0.2) hides low-contrast changes such as a disabled row (40 %
      // opacity). The limit is absolute, because the 0.1 % of the Storybook plan is 1296 pixels
      // on a 1440 × 900 page; 100 pixels stay below 0.1 % at every size the suite uses.
      threshold: 0.05,
      maxDiffPixels: 100,
      animations: 'disabled',
      caret: 'hide',
    },
  },
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://127.0.0.1:${PORT}`,
  },
  webServer: {
    command: `node tools/serve-static.mjs storybook-static ${PORT}`,
    url: `http://127.0.0.1:${PORT}/index.json`,
    reuseExistingServer: false,
  },
});
