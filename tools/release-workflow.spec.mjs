// Guards the publish step of .github/workflows/release.yml. npm reads a package spec such as
// `package/pane.tgz` as the GitHub shorthand `user/repo` and tries to clone it, which made the
// 0.2.0 release fail; a local tarball must be given as an explicit path (`./…`).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const workflow = readFileSync(new URL('../.github/workflows/release.yml', import.meta.url), 'utf8');

/** The first argument of every `npm publish` / `npm stage publish` call in the workflow. */
function publishSpecs(text) {
  return [...text.matchAll(/\bnpm (?:stage )?publish\s+("[^"]*"|\S+)/g)].map((m) =>
    m[1].replace(/^"|"$/g, ''),
  );
}

describe('release workflow', () => {
  it('finds the publish call', () => {
    expect(publishSpecs(workflow)).toHaveLength(1);
  });

  it('only stages: publishing needs the owner on npm with 2FA', () => {
    expect(workflow).toMatch(/\bnpm stage publish\b/);
    expect(workflow).not.toMatch(/\bnpm publish\b/);
  });

  it('passes the tarball as a path, never as a spec npm could read as user/repo', () => {
    for (const spec of publishSpecs(workflow)) expect(spec).toMatch(/^\.\//);
  });

  it('recognises the spec that broke 0.2.0', () => {
    expect(publishSpecs('npm stage publish "package/$FILE" --access public')).toEqual([
      'package/$FILE',
    ]);
  });
});
