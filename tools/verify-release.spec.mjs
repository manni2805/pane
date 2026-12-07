import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkLibraryPackage, checkRelease } from './verify-release.mjs';

const changelog = (version) =>
  [
    '# Changelog',
    '',
    '## [Unreleased]',
    '',
    `## [${version}] - 2026-12-08`,
    '',
    '### Added',
    '',
    '- Something.',
  ].join('\n');

const release = (overrides = {}) => ({
  tag: 'v0.1.0',
  rootVersion: '0.1.0',
  libVersion: '0.1.0',
  changelog: changelog('0.1.0'),
  ...overrides,
});

describe('checkRelease', () => {
  it('accepts a tag that matches both versions and a changelog section', () => {
    expect(checkRelease(release())).toEqual([]);
  });

  it('requires a tag of the form vX.Y.Z', () => {
    expect(checkRelease(release({ tag: '0.1.0' }))).toEqual([
      'tag "0.1.0" is not of the form vX.Y.Z',
    ]);
    expect(checkRelease(release({ tag: 'v0.1' }))).toEqual([
      'tag "v0.1" is not of the form vX.Y.Z',
    ]);
  });

  it.each(['v1.0.0-rc..1', 'v01.0.0', 'v1.0.0-', 'v1.0.0-01'])(
    'rejects %s, which is not valid semver',
    (tag) => {
      expect(checkRelease(release({ tag }))).toEqual([`tag "${tag}" is not of the form vX.Y.Z`]);
    },
  );

  it('accepts a pre-release tag', () => {
    const version = '1.0.0-rc.1';
    expect(
      checkRelease({
        tag: `v${version}`,
        rootVersion: version,
        libVersion: version,
        changelog: changelog(version),
      }),
    ).toEqual([]);
  });

  it('reports versions that differ from the tag', () => {
    expect(checkRelease(release({ rootVersion: '0.0.0', libVersion: '0.2.0' }))).toEqual([
      'package.json has version 0.0.0, the tag says 0.1.0',
      'projects/pane/package.json has version 0.2.0, the tag says 0.1.0',
    ]);
  });

  it.each([
    '## [0.1.0]',
    '## [0.1.0] - 8.12.2026',
    '## [0.1.0] - 2026-12-08 (draft)',
    '## [0x1x0] - 2026-12-08',
  ])('requires the exact heading with a date, not %s', (heading) => {
    expect(checkRelease(release({ changelog: ['# Changelog', '', heading].join('\n') }))).toEqual([
      'CHANGELOG.md has no section "## [0.1.0] - YYYY-MM-DD"',
    ]);
  });

  it('accepts a changelog with Windows line endings', () => {
    const crlf = changelog('0.1.0').split('\n').join('\r\n');
    expect(checkRelease(release({ changelog: crlf }))).toEqual([]);
  });

  it('requires a changelog section for the version', () => {
    expect(checkRelease(release({ changelog: changelog('0.0.9') }))).toEqual([
      'CHANGELOG.md has no section "## [0.1.0] - YYYY-MM-DD"',
    ]);
  });
});

describe('checkLibraryPackage', () => {
  const lib = () => ({
    name: '@manni2805/pane',
    version: '0.1.0',
    license: 'Apache-2.0 AND OFL-1.1',
    repository: {
      type: 'git',
      url: 'git+https://github.com/manni2805/pane.git',
      directory: 'projects/pane',
    },
    publishConfig: { access: 'public' },
    sideEffects: ['*.css'],
    exports: { './styles/*': './styles/*', './fonts/*': './fonts/*' },
  });

  it('accepts a package that is ready to publish', () => {
    expect(checkLibraryPackage(lib())).toEqual([]);
  });

  it('requires public access, because a scoped package is private by default', () => {
    expect(checkLibraryPackage({ ...lib(), publishConfig: undefined })).toEqual([
      'publishConfig.access must be "public"',
    ]);
  });

  it('requires the exact repository URL that trusted publishing compares', () => {
    const pkg = lib();
    pkg.repository.url = 'https://github.com/manni2805/pane';
    expect(checkLibraryPackage(pkg)).toEqual([
      'repository.url must be "git+https://github.com/manni2805/pane.git"',
    ]);
  });

  it('requires styles and fonts to be importable through exports', () => {
    expect(checkLibraryPackage({ ...lib(), exports: { '.': './src/public-api.ts' } })).toEqual([
      'exports must contain "./styles/*"',
      'exports must contain "./fonts/*"',
    ]);
  });

  it('keeps CSS as a side effect, so a bundler does not drop a CSS import', () => {
    expect(checkLibraryPackage({ ...lib(), sideEffects: false })).toEqual([
      'sideEffects must list "*.css"',
    ]);
  });

  it('passes for the package in this repository', () => {
    const pkg = JSON.parse(readFileSync('projects/pane/package.json', 'utf8'));
    expect(checkLibraryPackage(pkg)).toEqual([]);
  });
});
