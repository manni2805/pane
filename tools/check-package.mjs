// Checks the built package in dist/pane against the entry points of projects/pane/package.json
// (docs/adr/0014-secondary-entry-points.md). Run after `pnpm build`:
//   node tools/check-package.mjs
// Exits with 1 and lists every problem if an entry point is missing from the build or from
// `exports`, if entry points share an extra chunk file or import each other by relative path, or if
// the primary entry does more than re-export the public entry points.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MODULE_DIR = 'fesm2022';
const TYPES_DIR = 'types';
const KEPT_EXPORTS = ['./styles/*', './fonts/*'];

/** File base name the library builder gives an entry point, e.g. manni2805-pane-internal-util. */
export function bundleName(packageName, subpath) {
  const scopeless = packageName.replace(/^@/, '');
  const name = subpath === '.' ? scopeless : `${scopeless}-${subpath.replace(/^\.\//, '')}`;
  return name.replaceAll('/', '-').toLowerCase();
}

/** The entry points of the source package.json: every `exports` key with a TypeScript source. */
export function entryPointsOf(source) {
  return Object.entries(source.exports)
    .filter(([, target]) => typeof target === 'string' && /(?<!\.d)\.m?ts$/.test(target))
    .map(([subpath]) => ({
      subpath,
      bundle: bundleName(source.name, subpath),
      isPrimary: subpath === '.',
      isInternal: subpath.startsWith('./internal/'),
    }));
}

/** Module specifiers of the static and dynamic imports and re-exports in a module or d.ts file. */
function importsOf(code) {
  const pattern = /\b(?:from|import)\s*\(?\s*["']([^"']+)["']/g;
  return [...code.matchAll(pattern)].map((m) => m[1]);
}

/** Replaces comments with spaces, keeping line breaks, so offsets still point to the same line. */
function blankComments(code) {
  return code.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (c) => c.replace(/[^\n]/g, ' '));
}

/** Line of the first statement of the primary module that is neither an import nor an export. */
function firstOwnCode(code) {
  const text = blankComments(code);
  let offset = 0;
  for (const statement of text.split(';')) {
    const start = offset + (statement.length - statement.trimStart().length);
    offset += statement.length + 1;
    const trimmed = statement.trim();
    if (trimmed && !/^(?:import|export)\b/.test(trimmed))
      return text.slice(0, start).split('\n').length;
  }
  return null;
}

/**
 * Problems of a built package.
 * @param source  projects/pane/package.json
 * @param built   dist/pane/package.json
 * @param files   files below dist/pane as { 'fesm2022/x.mjs': content, … } (only fesm2022/ and types/ are read)
 */
export function checkPackage({ source, built, files }) {
  const problems = [];
  const entries = entryPointsOf(source);
  const subpaths = new Set(entries.map((e) => e.subpath));
  const owned = new Set();

  for (const { subpath, bundle } of entries) {
    const modulePath = `${MODULE_DIR}/${bundle}.mjs`;
    const typesPath = `${TYPES_DIR}/${bundle}.d.ts`;
    owned.add(modulePath).add(typesPath);
    const conditions = built.exports?.[subpath];
    if (!conditions) problems.push(`exports has no entry point "${subpath}"`);
    else {
      if (conditions.types !== `./${typesPath}`)
        problems.push(`exports["${subpath}"].types must be "./${typesPath}"`);
      if (conditions.default !== `./${modulePath}`)
        problems.push(`exports["${subpath}"].default must be "./${modulePath}"`);
    }
    if (!(modulePath in files)) problems.push(`missing ${modulePath} of entry point "${subpath}"`);
    if (!(typesPath in files)) problems.push(`missing ${typesPath} of entry point "${subpath}"`);
  }

  for (const key of KEPT_EXPORTS)
    if (!built.exports?.[key]) problems.push(`exports must keep "${key}"`);

  const code = Object.keys(files).filter(
    (f) => (f.startsWith(`${MODULE_DIR}/`) || f.startsWith(`${TYPES_DIR}/`)) && !f.endsWith('.map'),
  );
  for (const file of code)
    if (!owned.has(file))
      problems.push(
        `${file} belongs to no entry point: a module is shared through a relative import`,
      );

  for (const file of code) {
    for (const specifier of importsOf(files[file])) {
      if (specifier.startsWith('.'))
        problems.push(`${file} imports "${specifier}"; use the package specifier`);
      else if (specifier === source.name)
        problems.push(`${file} imports the primary entry "${specifier}", which re-exports it`);
      else if (specifier.startsWith(`${source.name}/`)) {
        const subpath = `./${specifier.slice(source.name.length + 1)}`;
        if (!subpaths.has(subpath))
          problems.push(`${file} imports "${specifier}", which is not an entry point`);
      }
    }
  }

  const primary = entries.find((e) => e.isPrimary);
  const primaryPath = `${MODULE_DIR}/${primary.bundle}.mjs`;
  const primaryCode = files[primaryPath];
  if (primaryCode !== undefined) {
    const line = firstOwnCode(primaryCode);
    if (line !== null)
      problems.push(
        `${primaryPath} has code of its own (line ${line}); it may only re-export entry points`,
      );
    const reexported = new Set(importsOf(primaryCode));
    for (const { subpath, isPrimary, isInternal } of entries) {
      if (isPrimary || isInternal) continue;
      const specifier = `${source.name}/${subpath.slice(2)}`;
      if (!reexported.has(specifier))
        problems.push(`${primaryPath} does not re-export "${specifier}"`);
    }
  }
  return problems;
}

/** Reads every file below `dir` into { 'relative/posix/path': content }. */
function readTree(dir, prefix = '') {
  const files = {};
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) Object.assign(files, readTree(full, rel));
    else files[rel] = readFileSync(full, 'utf8');
  }
  return files;
}

function main() {
  const dist = 'dist/pane';
  if (!existsSync(path.join(dist, 'package.json'))) {
    console.error(`No build in ${dist}; run pnpm build first.`);
    process.exit(2);
  }
  const source = JSON.parse(readFileSync('projects/pane/package.json', 'utf8'));
  const built = JSON.parse(readFileSync(path.join(dist, 'package.json'), 'utf8'));
  const files = {
    ...readTree(path.join(dist, MODULE_DIR), MODULE_DIR),
    ...readTree(path.join(dist, TYPES_DIR), TYPES_DIR),
  };
  const problems = checkPackage({ source, built, files });
  if (problems.length) {
    console.error(
      `The package in ${dist} does not match its entry points:\n${problems.map((p) => `- ${p}`).join('\n')}`,
    );
    process.exit(1);
  }
  console.log(
    `The package in ${dist} has one module file per entry point (${entryPointsOf(source).length}).`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
