import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkImageVersion, readPlaywrightImage } from './visual.mjs';

const IMAGE =
  'mcr.microsoft.com/playwright:v1.65.1-noble@sha256:1507cbfc550a63a6b7396791ca4f00df17beb56342d2447b3f106c306f525579';

describe('readPlaywrightImage', () => {
  it('reads the container image of the workflow', () => {
    expect(readPlaywrightImage(`    container:\n      image: ${IMAGE}\n`)).toBe(IMAGE);
  });

  it('fails when the workflow has no Playwright image', () => {
    expect(() => readPlaywrightImage('jobs: {}')).toThrow(/playwright/);
  });
});

describe('checkImageVersion', () => {
  it('accepts the image of the same Playwright version', () => {
    expect(() => checkImageVersion(IMAGE, '1.65.1')).not.toThrow();
  });

  it('fails when the versions differ', () => {
    expect(() => checkImageVersion(IMAGE, '1.66.0')).toThrow(/1\.66\.0/);
  });

  it('holds for the committed workflow and package.json', () => {
    const image = readPlaywrightImage(readFileSync('.github/workflows/ci.yml', 'utf8'));
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(() => checkImageVersion(image, pkg.devDependencies['@playwright/test'])).not.toThrow();
  });
});
