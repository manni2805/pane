// Runs the visual and accessibility tests in the pinned Playwright container, the same image as CI.
//   node tools/visual.mjs            compare with the reference screenshots
//   node tools/visual.mjs --update   write new reference screenshots
// Build the Storybook first (`pnpm build-storybook`). Needs Docker.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** Returns the Playwright image of the CI workflow – the single place where it is pinned. */
export function readPlaywrightImage(workflow) {
  const match = /^\s*image:\s*(mcr\.microsoft\.com\/playwright:\S+)\s*$/m.exec(workflow);
  if (!match?.[1]) throw new Error('No mcr.microsoft.com/playwright image found in ci.yml');
  return match[1];
}

/** The image tag must carry the version of @playwright/test, otherwise the browsers do not match. */
export function checkImageVersion(image, version) {
  const tag = /:v(\d+\.\d+\.\d+)-/.exec(image)?.[1];
  if (tag !== version) {
    throw new Error(`Playwright image ${image} does not match @playwright/test ${version}`);
  }
}

function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const image = readPlaywrightImage(
    readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8'),
  );
  const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
  checkImageVersion(image, pkg.devDependencies['@playwright/test']);

  const args = ['node_modules/@playwright/test/cli.js', 'test'];
  if (process.argv.includes('--update')) args.push('--update-snapshots=all');
  const result = spawnSync(
    'docker',
    ['run', '--rm', '--ipc=host', '-v', `${root}:/work`, '-w', '/work', image, 'node', ...args],
    { stdio: 'inherit' },
  );
  if (result.error) {
    console.error(`Could not start Docker: ${result.error.message}`);
    process.exit(1);
  }
  process.exit(result.status ?? 1);
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url)
  main();
