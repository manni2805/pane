import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkContrast, contrastRatio, resolveColor } from './contrast.mjs';

const readJson = (file) =>
  JSON.parse(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));

const tokens = {
  color: {
    themes: [{ id: 'light' }, { id: 'dark' }],
    tokens: [
      { name: 'bg', value: { light: '#ffffff', dark: '#000000' } },
      { name: 'ink', value: { light: '#000000', dark: '#ffffff' } },
      { name: 'faint', value: { light: '#eeeeee', dark: '#111111' } },
      { name: 'focus', value: { light: '{ink}', dark: '{ink}' } },
      { name: 'glass', value: { light: 'rgba(255,255,255,0.5)', dark: 'rgba(0,0,0,0.5)' } },
    ],
  },
};

describe('contrastRatio', () => {
  it('follows the WCAG 2.2 formula', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
  });

  it('is symmetric', () => {
    expect(contrastRatio('#0b6b70', '#eef1f4')).toBe(contrastRatio('#eef1f4', '#0b6b70'));
  });
});

describe('resolveColor', () => {
  it('follows references to other tokens', () => {
    expect(resolveColor(tokens, 'focus', 'dark')).toBe('#ffffff');
  });

  it('rejects unknown tokens and colours that are not opaque hex values', () => {
    expect(() => resolveColor(tokens, 'missing', 'light')).toThrow(/missing/);
    expect(() => resolveColor(tokens, 'glass', 'light')).toThrow(/opaque/);
  });
});

describe('checkContrast', () => {
  it('reports every pair below its minimum, per theme', () => {
    const failures = checkContrast(tokens, {
      pairs: [
        { foreground: ['ink'], background: ['bg'], min: 4.5 },
        { foreground: ['faint'], background: ['bg'], min: 3 },
      ],
    });
    expect(failures.map((f) => `${f.theme} ${f.foreground}/${f.background}`)).toEqual([
      'light faint/bg',
      'dark faint/bg',
    ]);
    expect(failures[0]?.ratio).toBeLessThan(3);
  });

  it('confirms every contrast pair of the brand book in light and dark', () => {
    const failures = checkContrast(
      readJson('projects/pane/styles/tokens.json'),
      readJson('projects/pane/styles/tokens.contrast.json'),
    );
    expect(failures).toEqual([]);
  });
});
