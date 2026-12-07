import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { resolveFile, serve } from './serve-static.mjs';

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

describe('resolveFile with a malformed URL', () => {
  it('returns null instead of throwing', () => {
    expect(resolveFile(root, '/%E0')).toBeNull();
  });
});

describe('serve', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'pane-serve-'));
  let server;
  let base;

  beforeAll(async () => {
    writeFileSync(path.join(dir, 'index.json'), '{"entries":{}}');
    server = await serve(dir, 0);
    base = `http://127.0.0.1:${server.address().port}`;
  });

  afterAll(() => new Promise((resolve) => server.close(resolve)));

  it('serves a file with its content type', async () => {
    const res = await fetch(`${base}/index.json`);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('application/json; charset=utf-8');
    expect(await res.json()).toEqual({ entries: {} });
  });

  it('answers 404 for a missing file', async () => {
    expect((await fetch(`${base}/missing.js`)).status).toBe(404);
  });

  it('answers 400 for a malformed URL and keeps running', async () => {
    expect((await fetch(`${base}/%E0`)).status).toBe(400);
    expect((await fetch(`${base}/index.json`)).status).toBe(200);
  });
});
