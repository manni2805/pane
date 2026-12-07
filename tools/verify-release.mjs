// Checks before a release is published. Used by the release workflow and runnable locally:
//   node tools/verify-release.mjs v0.1.0
// Exits with 1 and lists every problem if the tag, the versions, the changelog or the
// package metadata are not ready.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPOSITORY_URL = 'git+https://github.com/manni2805/pane.git';
// Semantic Versioning 2.0.0: no leading zeros, dot-separated pre-release identifiers.
const NUMBER = String.raw`(?:0|[1-9]\d*)`;
const IDENTIFIER = String.raw`(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)`;
const TAG = new RegExp(
  String.raw`^v(${NUMBER}\.${NUMBER}\.${NUMBER}(?:-${IDENTIFIER}(?:\.${IDENTIFIER})*)?)$`,
);
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Tag, both package versions and the changelog section must agree. */
export function checkRelease({ tag, rootVersion, libVersion, changelog }) {
  const match = TAG.exec(tag);
  if (!match) return [`tag "${tag}" is not of the form vX.Y.Z`];
  const version = match[1];
  const problems = [];
  if (rootVersion !== version)
    problems.push(`package.json has version ${rootVersion}, the tag says ${version}`);
  if (libVersion !== version)
    problems.push(`projects/pane/package.json has version ${libVersion}, the tag says ${version}`);
  // Compared as text, not as a regexp built from the tag.
  const prefix = `## [${version}] - `;
  const hasSection = changelog
    .split(/\r?\n/)
    .some((line) => line.startsWith(prefix) && DATE.test(line.slice(prefix.length)));
  if (!hasSection) problems.push(`CHANGELOG.md has no section "## [${version}] - YYYY-MM-DD"`);
  return problems;
}

/** Metadata the published package needs (see docs/adr/0012-publish-to-npm.md). */
export function checkLibraryPackage(pkg) {
  const problems = [];
  if (pkg.publishConfig?.access !== 'public')
    problems.push('publishConfig.access must be "public"');
  if (pkg.repository?.url !== REPOSITORY_URL)
    problems.push(`repository.url must be "${REPOSITORY_URL}"`);
  for (const key of ['./styles/*', './fonts/*'])
    if (!pkg.exports?.[key]) problems.push(`exports must contain "${key}"`);
  if (!Array.isArray(pkg.sideEffects) || !pkg.sideEffects.includes('*.css'))
    problems.push('sideEffects must list "*.css"');
  return problems;
}

function main(tag) {
  const read = (file) => readFileSync(file, 'utf8');
  const lib = JSON.parse(read('projects/pane/package.json'));
  const problems = [
    ...checkRelease({
      tag,
      rootVersion: JSON.parse(read('package.json')).version,
      libVersion: lib.version,
      changelog: read('CHANGELOG.md'),
    }),
    ...checkLibraryPackage(lib).map((p) => `projects/pane/package.json: ${p}`),
  ];
  if (problems.length) {
    console.error(`Release ${tag} is not ready:\n${problems.map((p) => `- ${p}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`Release ${tag} is ready.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) {
    console.error('Usage: node tools/verify-release.mjs vX.Y.Z');
    process.exit(2);
  }
  main(process.argv[2]);
}
