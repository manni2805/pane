import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { generateTokensCss, readSpecVersion } from './generate.mjs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

const minimal = {
  color: {
    themes: [
      { id: 'light', name: 'Light' },
      { id: 'dark', name: 'Dark' },
    ],
    tokens: [
      { name: 'ink', value: { light: '#000000', dark: '#ffffff' } },
      { name: 'focus', value: { light: '{ink}', dark: '{ink}' } },
    ],
  },
  type: {
    fonts: [{ family: 'Sans', file: 'fonts/Sans.woff2', weight: '100 900' }],
    families: { sans: '"Sans", sans-serif' },
    groups: [
      {
        name: 'Text',
        family: 'sans',
        styles: [{ name: 'body', fontSize: '17px', lineHeight: '24px', fontWeight: 400 }],
      },
      {
        name: 'Numerals',
        family: 'sans',
        styles: [
          {
            name: 'numeral',
            fontSize: '28px',
            lineHeight: '32px',
            fontWeight: 650,
            letterSpacing: '-0.8px',
          },
        ],
      },
    ],
  },
  spacing: { tokens: [{ name: 'space-1', value: '4px' }] },
  radius: { tokens: [] },
  shadow: { tokens: [{ name: 'shadow-card', value: { light: '0 1px 2px #000', dark: 'none' } }] },
  backdrop: { tokens: [] },
  size: { tokens: [] },
  opacity: { tokens: [] },
  breakpoint: { tokens: [{ name: 'breakpoint-md', value: '600px' }] },
  layer: { tokens: [{ name: 'layer-bar', value: '10' }] },
};

describe('generateTokensCss', () => {
  it('reproduces the shipped tokens.css byte for byte from tokens.json', () => {
    const tokens = JSON.parse(read('projects/pane/styles/tokens.json'));
    const specVersion = readSpecVersion(read('projects/pane/src/lib/version.ts'));
    expect(generateTokensCss(tokens, { specVersion })).toBe(
      read('projects/pane/styles/tokens.css'),
    );
  });

  const css = generateTokensCss(minimal, { specVersion: '9.9.9' });

  it('names the specification version in the header', () => {
    expect(css.split('\n')[0]).toBe(
      '/* Generated from Pane tokens.json (Pane 9.9.9) – do not edit */',
    );
  });

  it('points the font faces to the fonts folder next to styles/', () => {
    expect(css).toContain('src:url("../fonts/Sans.woff2") format("woff2");font-weight:100 900;');
  });

  it('writes the layer tokens before the breakpoints and the font families last in :root', () => {
    const root = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));
    expect(root.indexOf('--layer-bar')).toBeLessThan(root.indexOf('--breakpoint-md'));
    expect(root.trimEnd().endsWith('--font-sans: "Sans", sans-serif;')).toBe(true);
  });

  it('turns token references into var() and keeps light as the default theme', () => {
    expect(css).toContain(
      ':root, [data-theme="light"] {\n  color-scheme: light;\n  --ink: #000000;\n  --focus: var(--ink);',
    );
    expect(css).toContain('[data-theme="dark"] {\n  color-scheme: dark;\n  --ink: #ffffff;');
  });

  it('adds the themed shadows after the colours of each theme', () => {
    expect(css).toContain('--focus: var(--ink);\n  --shadow-card: 0 1px 2px #000;\n}');
    expect(css).toContain('--shadow-card: none;\n}');
  });

  it('scales type styles with --pn-text-scale and gives numerals tabular figures', () => {
    expect(css).toContain(
      '.t-body{font-family:var(--font-sans);font-size:calc(17px * var(--pn-text-scale));line-height:calc(24px * var(--pn-text-scale));font-weight:400;}',
    );
    expect(css).toContain(
      'font-weight:650;letter-spacing:-0.8px;font-variant-numeric:tabular-nums;}',
    );
  });

  it('gives the numeral style of the specification tabular figures', () => {
    const tokens = JSON.parse(read('projects/pane/styles/tokens.json'));
    const real = generateTokensCss(tokens, { specVersion: '1.0.0' });
    expect(real).toMatch(/^\.t-numeral\{[^}]*font-variant-numeric:tabular-nums;\}$/m);
  });

  it('fails on a top-level group it does not know how to write', () => {
    const extended = { ...minimal, motion: { tokens: [{ name: 'ease', value: 'linear' }] } };
    expect(() => generateTokensCss(extended, { specVersion: '1.0.0' })).toThrow(/motion/);
  });

  it('fails on a reference to an unknown token', () => {
    const broken = JSON.parse(JSON.stringify(minimal));
    broken.color.tokens[1].value.dark = '{missing}';
    expect(() => generateTokensCss(broken, { specVersion: '1.0.0' })).toThrow(/missing/);
  });
});

describe('readSpecVersion', () => {
  it('reads PANE_SPEC_VERSION from version.ts', () => {
    expect(readSpecVersion("export const PANE_SPEC_VERSION = '3.17.1';")).toBe('3.17.1');
  });

  it('fails when the constant is missing', () => {
    expect(() => readSpecVersion('export const OTHER = 1;')).toThrow(/PANE_SPEC_VERSION/);
  });
});
