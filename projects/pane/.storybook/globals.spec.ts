// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { applyGlobals } from './globals';

describe('applyGlobals', () => {
  let root: HTMLElement;
  beforeEach(() => {
    root = document.createElement('html');
  });

  it('sets the defaults: light theme, petrol accent, German', () => {
    applyGlobals(root, {}, false);
    expect(root.getAttribute('data-theme')).toBe('light');
    expect(root.hasAttribute('data-accent')).toBe(false);
    expect(root.hasAttribute('data-palette')).toBe(false);
    expect(root.hasAttribute('data-density')).toBe(false);
    expect(root.hasAttribute('data-reduce-motion')).toBe(false);
    expect(root.lang).toBe('de');
  });

  it('follows the system colour scheme for the theme "system"', () => {
    applyGlobals(root, { theme: 'system' }, true);
    expect(root.getAttribute('data-theme')).toBe('dark');
    applyGlobals(root, { theme: 'system' }, false);
    expect(root.getAttribute('data-theme')).toBe('light');
  });

  it('sets accent, soft palette, density, reduced motion and language', () => {
    applyGlobals(
      root,
      {
        theme: 'dark',
        accent: 'berry',
        palette: 'soft',
        density: 'compact',
        motion: 'reduce',
        lang: 'en',
      },
      false,
    );
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(root.getAttribute('data-accent')).toBe('berry');
    expect(root.getAttribute('data-palette')).toBe('soft');
    expect(root.getAttribute('data-density')).toBe('compact');
    expect(root.hasAttribute('data-reduce-motion')).toBe(true);
    expect(root.lang).toBe('en');
  });

  it('removes the attributes again when switching back', () => {
    applyGlobals(
      root,
      { accent: 'blue', palette: 'soft', density: 'auto', motion: 'reduce' },
      false,
    );
    applyGlobals(root, {}, false);
    expect(root.hasAttribute('data-accent')).toBe(false);
    expect(root.hasAttribute('data-palette')).toBe(false);
    expect(root.hasAttribute('data-density')).toBe(false);
    expect(root.hasAttribute('data-reduce-motion')).toBe(false);
  });
});
