import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolveFile } from './serve-static.mjs';

const root = path.resolve('storybook-static');

describe('resolveFile', () => {
  it('serves index.html for a folder', () => {
    expect(resolveFile(root, '/')).toBe(path.join(root, 'index.html'));
  });

  it('ignores the query string', () => {
    expect(resolveFile(root, '/iframe.html?id=foundations-icons--icons')).toBe(
      path.join(root, 'iframe.html'),
    );
  });

  it('keeps dot segments inside the folder', () => {
    expect(resolveFile(root, '/../package.json')).toBe(path.join(root, 'package.json'));
  });

  it('refuses encoded slashes that would leave the folder', () => {
    expect(resolveFile(root, '/..%2Fpackage.json')).toBeNull();
    // A backslash is a separator on Windows only; elsewhere it is part of a file name in the folder.
    const backslash = resolveFile(root, '/..%5Cpackage.json');
    if (path.sep === '\\') expect(backslash).toBeNull();
    else expect(backslash?.startsWith(root + path.sep)).toBe(true);
  });
});
