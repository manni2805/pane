// Fails when a dependency, tool, GitHub Action or container image is not pinned to an exact version.
// CLAUDE.md rule 4. Usage: `pnpm check:pinning` (exit code 1 on findings).

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SEMVER =
  /^\d+\.\d+\.\d+(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
const COMMIT_SHA = /^[0-9a-f]{40}$/;
const SHA256 = /^[0-9a-f]{64}$/;
const DEPENDENCY_SECTIONS = [
  'dependencies',
  'devDependencies',
  'optionalDependencies',
  'peerDependencies',
];

/** True if a dependency spec names exactly one version (also through an npm alias). */
export function isExactVersion(spec) {
  if (typeof spec !== 'string') return false;
  const alias = /^npm:(?:@[^/@]+\/)?[^@]+@(.+)$/.exec(spec);
  return SEMVER.test(alias ? alias[1] : spec);
}

/** Findings for ranges in the dependency sections of a package.json, and for overrides pnpm ignores there. */
export function checkDependencies(pkg, file, { allowPeerRanges = false } = {}) {
  const findings = [];
  const report = (where, name, spec) =>
    findings.push(`${file}: ${where}.${name} is "${spec}" – use an exact version`);

  for (const section of DEPENDENCY_SECTIONS) {
    if (section === 'peerDependencies' && allowPeerRanges) continue;
    for (const [name, spec] of Object.entries(pkg[section] ?? {})) {
      if (!isExactVersion(spec)) report(section, name, spec);
    }
  }
  if (pkg.pnpm?.overrides) {
    findings.push(`${file}: pnpm.overrides is ignored by pnpm – move it to pnpm-workspace.yaml`);
  }
  return findings;
}

/** `packageManager` must be pnpm with an exact version (optionally followed by an integrity hash). */
export function checkPackageManager(pkg) {
  const value = pkg.packageManager;
  const match = typeof value === 'string' ? /^pnpm@([^+]+)(?:\+.+)?$/.exec(value) : null;
  if (match && SEMVER.test(match[1])) return [];
  return [`package.json: packageManager "${value ?? ''}" must be "pnpm@<exact version>"`];
}

/** `engines.node` must be exact and equal to the version in .nvmrc. */
export function checkEngines(pkg, nvmrc) {
  const findings = [];
  const wanted = String(nvmrc ?? '')
    .trim()
    .replace(/^v/, '');
  const node = pkg.engines?.node;
  if (!SEMVER.test(wanted)) findings.push(`.nvmrc: "${wanted}" is not an exact version`);
  if (!isExactVersion(node)) {
    findings.push(`package.json: engines.node "${node ?? ''}" is not an exact version`);
  } else if (SEMVER.test(wanted) && node !== wanted) {
    findings.push(`package.json: engines.node "${node}" differs from .nvmrc "${wanted}"`);
  }
  return findings;
}

const unquote = (value) => value.trim().replace(/^["']|["']$/g, '');

/** Findings for ranges under `overrides:` in pnpm-workspace.yaml (block style, one override per line). */
export function checkWorkspaceOverrides(text, file) {
  const findings = [];
  let inside = false;
  text.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.replace(/(^|\s)#.*$/, '').trimEnd(); // YAML: a comment needs a space before the #
    if (line === '') return;
    if (/^\S/.test(line)) {
      const start = /^(["']?)overrides\1\s*:\s*(.*)$/.exec(line);
      inside = start !== null;
      if (start?.[2])
        findings.push(`${file}:${index + 1}: write overrides as a block, one per line`);
      return;
    }
    if (!inside) return;
    const match = /^\s+("[^"]*"|'[^']*'|[^:]+):\s*(.*)$/.exec(line);
    const name = match ? unquote(match[1]) : line.trim();
    const spec = match ? unquote(match[2]) : '';
    if (!isExactVersion(spec)) {
      findings.push(`${file}:${index + 1}: overrides.${name} is "${spec}" – use an exact version`);
    }
  });
  return findings;
}

/** Every `uses:` in a workflow must reference a commit SHA plus a `# vX.Y.Z` comment, or a digest. */
export function checkWorkflow(text, file) {
  const findings = [];
  text.split(/\r?\n/).forEach((line, index) => {
    const match = /^\s*(?:-\s*)?uses:\s*([^#\s]+|"[^"]*"|'[^']*')\s*(#.*)?$/.exec(line);
    if (!match) return;
    const ref = unquote(match[1]);
    const comment = match[2] ?? '';
    const at = `${file}:${index + 1}`;
    if (ref.startsWith('./')) return;
    if (ref.startsWith('docker://')) {
      if (!/@sha256:[0-9a-f]{64}$/.test(ref)) {
        findings.push(`${at}: image "${ref}" is not pinned by digest (@sha256:…)`);
      }
      return;
    }
    const version = ref.split('@')[1] ?? '';
    if (!COMMIT_SHA.test(version)) {
      findings.push(`${at}: action "${ref}" is not pinned to a commit SHA`);
    } else if (!/^#\s*v?\d+(\.\d+){0,2}\S*/.test(comment)) {
      findings.push(`${at}: action "${ref}" needs a version comment like "# v1.2.3"`);
    }
  });
  return findings;
}

/** Container images (workflow `image:`/`container:`, Dockerfile `FROM`, JSON `"image"`) need a digest. */
export function checkImages(text, file) {
  const findings = [];
  const patterns = [
    /^\s*(?:-\s*)?(?:image|container):\s*([^\s#{}]+)\s*(?:#.*)?$/,
    /^\s*FROM\s+(?:--platform=\S+\s+)?(\S+)/i,
    /"image"\s*:\s*"([^"]+)"/,
  ];
  text.split(/\r?\n/).forEach((line, index) => {
    for (const pattern of patterns) {
      const match = pattern.exec(line);
      if (!match) continue;
      const image = unquote(match[1]);
      if (image === 'scratch' || /@sha256:[0-9a-f]{64}$/.test(image)) break;
      findings.push(`${file}:${index + 1}: image "${image}" is not pinned by digest (@sha256:…)`);
      break;
    }
  });
  return findings;
}

/** A tool lock file (e.g. tools/d2.lock.json) needs an exact version and a SHA-256 per asset. */
export function checkToolLock(lock, file) {
  const findings = [];
  if (!SEMVER.test(String(lock.version ?? ''))) {
    findings.push(`${file}: version "${lock.version ?? ''}" is not exact`);
  }
  const assets = Object.entries(lock.assets ?? {});
  if (assets.length === 0) findings.push(`${file}: no assets with checksums`);
  for (const [platform, asset] of assets) {
    if (!SHA256.test(String(asset?.sha256 ?? ''))) {
      findings.push(`${file}: assets.${platform}.sha256 is not a SHA-256 hex digest`);
    }
  }
  return findings;
}

const listFiles = (dir, predicate) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isFile() && predicate(entry.name))
        .map((entry) => path.join(dir, entry.name))
    : [];

/** Runs every check against the repository at `root` and returns all findings. */
export function checkRepository(root) {
  const read = (file) => readFileSync(path.join(root, file), 'utf8');
  const rel = (file) => path.relative(root, file).split(path.sep).join('/');
  const findings = [];

  const rootPkg = JSON.parse(read('package.json'));
  findings.push(...checkDependencies(rootPkg, 'package.json'));
  findings.push(...checkPackageManager(rootPkg));
  findings.push(
    ...checkEngines(rootPkg, existsSync(path.join(root, '.nvmrc')) ? read('.nvmrc') : ''),
  );

  if (existsSync(path.join(root, 'pnpm-workspace.yaml'))) {
    findings.push(...checkWorkspaceOverrides(read('pnpm-workspace.yaml'), 'pnpm-workspace.yaml'));
  }

  // Published libraries declare peer ranges for their consumers; everything else is exact.
  const projectsDir = path.join(root, 'projects');
  if (existsSync(projectsDir)) {
    for (const entry of readdirSync(projectsDir, { withFileTypes: true })) {
      const file = path.join(projectsDir, entry.name, 'package.json');
      if (entry.isDirectory() && existsSync(file)) {
        const pkg = JSON.parse(readFileSync(file, 'utf8'));
        findings.push(...checkDependencies(pkg, rel(file), { allowPeerRanges: true }));
      }
    }
  }

  const isYaml = (name) => /\.ya?ml$/.test(name);
  const actionsDir = path.join(root, '.github', 'actions');
  const compositeActions = existsSync(actionsDir)
    ? readdirSync(actionsDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .flatMap((entry) =>
          listFiles(path.join(actionsDir, entry.name), (n) => /^action\.ya?ml$/.test(n)),
        )
    : [];
  for (const file of [
    ...listFiles(path.join(root, '.github', 'workflows'), isYaml),
    ...compositeActions,
  ]) {
    const text = readFileSync(file, 'utf8');
    findings.push(...checkWorkflow(text, rel(file)), ...checkImages(text, rel(file)));
  }

  for (const file of listFiles(path.join(root, 'tools'), (n) => n.endsWith('.lock.json'))) {
    const text = readFileSync(file, 'utf8');
    findings.push(...checkToolLock(JSON.parse(text), rel(file)), ...checkImages(text, rel(file)));
  }

  for (const file of listFiles(root, (n) => /^Dockerfile/.test(n))) {
    findings.push(...checkImages(readFileSync(file, 'utf8'), rel(file)));
  }

  return findings;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const findings = checkRepository(root);
  if (findings.length > 0) {
    console.error(`Pinning check failed (${findings.length}):`);
    for (const finding of findings) console.error(`  - ${finding}`);
    process.exit(1);
  }
  console.log('Pinning check passed: every version is exact.');
}
