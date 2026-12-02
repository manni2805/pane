// Serves a static folder (the built Storybook) for the visual and accessibility tests.
//   node tools/serve-static.mjs [dir] [port]     defaults: storybook-static 6007
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
};

/** Returns the decoded path of a request URL, or null if it is not valid percent-encoding. */
function decodePath(url) {
  try {
    return decodeURIComponent(new URL(url, 'http://localhost').pathname);
  } catch {
    return null;
  }
}

/** Maps a request URL to a file inside `root`, or returns null if it leaves `root` or is malformed. */
export function resolveFile(root, url) {
  const pathname = decodePath(url);
  if (pathname === null) return null;
  const file = path.resolve(
    root,
    `.${pathname.endsWith('/') ? `${pathname}index.html` : pathname}`,
  );
  const base = path.resolve(root);
  return file === base || file.startsWith(base + path.sep) ? file : null;
}

export function serve(root, port) {
  const server = createServer((req, res) => {
    if (decodePath(req.url ?? '/') === null) {
      res.writeHead(400).end('Bad request');
      return;
    }
    const file = resolveFile(root, req.url ?? '/');
    let size = -1;
    try {
      if (file) size = statSync(file).isFile() ? statSync(file).size : -1;
    } catch {
      size = -1;
    }
    if (!file || size < 0) {
      res.writeHead(404).end('Not found');
      return;
    }
    res.writeHead(200, {
      'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream',
      'content-length': size,
    });
    createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)));
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const [dir = 'storybook-static', port = '6007'] = process.argv.slice(2);
  await serve(dir, Number(port));
  console.log(`Serving ${dir} on http://127.0.0.1:${port}`);
}
