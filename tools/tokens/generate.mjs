// Generates projects/pane/styles/tokens.css from tokens.json, the single source of the tokens.
//   node tools/tokens/generate.mjs          write tokens.css
//   node tools/tokens/generate.mjs --check  fail if tokens.css differs from the generated output
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Order of the theme-independent groups in :root, as in the shipped tokens.css of the specification.
const ROOT_GROUPS = ['spacing', 'radius', 'backdrop', 'size', 'opacity', 'layer', 'breakpoint'];
// Every other top-level key the generator writes; an unknown group fails instead of being dropped.
const KNOWN_KEYS = new Set(['name', 'version', 'color', 'type', 'shadow', ...ROOT_GROUPS]);
// Type groups whose styles use tabular figures (brand book, Typography: numerals).
const TABULAR_GROUPS = new Set(['Numerals']);

/** Reads `PANE_SPEC_VERSION` from the source of `version.ts`. */
export function readSpecVersion(source) {
  const match = /PANE_SPEC_VERSION\s*=\s*'([^']+)'/.exec(source);
  if (!match?.[1]) throw new Error('PANE_SPEC_VERSION not found in version.ts');
  return match[1];
}

/** Returns the content of tokens.css for the given tokens.json object. */
export function generateTokensCss(tokens, { specVersion }) {
  const unknown = Object.keys(tokens).filter((key) => !KNOWN_KEYS.has(key));
  if (unknown.length > 0) {
    throw new Error(`tokens.json has groups the generator does not write: ${unknown.join(', ')}`);
  }
  const names = new Set(tokens.color.tokens.map((token) => token.name));
  const value = (raw) => {
    const ref = /^\{(.+)\}$/.exec(raw);
    if (!ref) return raw;
    if (!names.has(ref[1])) throw new Error(`Unknown token reference {${ref[1]}}`);
    return `var(--${ref[1]})`;
  };

  const lines = [`/* Generated from Pane tokens.json (Pane ${specVersion}) – do not edit */`];

  for (const font of tokens.type.fonts) {
    lines.push(
      `@font-face{font-family:"${font.family}";src:url("../${font.file}") format("woff2");` +
        `font-weight:${font.weight};font-style:normal;font-display:swap}`,
    );
  }

  lines.push(':root {');
  for (const group of ROOT_GROUPS) {
    for (const token of tokens[group].tokens) lines.push(`  --${token.name}: ${token.value};`);
  }
  for (const [family, stack] of Object.entries(tokens.type.families)) {
    lines.push(`  --font-${family}: ${stack};`);
  }
  lines.push('}');

  for (const { id } of tokens.color.themes) {
    lines.push(id === 'light' ? ':root, [data-theme="light"] {' : `[data-theme="${id}"] {`);
    lines.push(`  color-scheme: ${id};`);
    for (const token of [...tokens.color.tokens, ...tokens.shadow.tokens]) {
      lines.push(`  --${token.name}: ${value(token.value[id])};`);
    }
    lines.push('}');
  }

  for (const group of tokens.type.groups) {
    for (const style of group.styles) {
      let css =
        `font-family:var(--font-${group.family});` +
        `font-size:calc(${style.fontSize} * var(--pn-text-scale));` +
        `line-height:calc(${style.lineHeight} * var(--pn-text-scale));` +
        `font-weight:${style.fontWeight};`;
      if (style.letterSpacing) css += `letter-spacing:${style.letterSpacing};`;
      if (TABULAR_GROUPS.has(group.name)) css += 'font-variant-numeric:tabular-nums;';
      lines.push(`.t-${style.name}{${css}}`);
    }
  }

  return `${lines.join('\n')}\n`;
}

function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const styles = path.join(root, 'projects/pane/styles');
  const tokens = JSON.parse(readFileSync(path.join(styles, 'tokens.json'), 'utf8'));
  const specVersion = readSpecVersion(
    readFileSync(path.join(root, 'projects/pane/src/lib/version.ts'), 'utf8'),
  );
  const target = path.join(styles, 'tokens.css');
  const css = generateTokensCss(tokens, { specVersion });

  if (process.argv.includes('--check')) {
    if (readFileSync(target, 'utf8') !== css) {
      console.error('tokens.css is out of date. Run `pnpm tokens:build` and commit the result.');
      process.exit(1);
    }
    console.log('Token check passed: tokens.css matches tokens.json.');
    return;
  }
  writeFileSync(target, css);
  console.log('Wrote projects/pane/styles/tokens.css');
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url)
  main();
