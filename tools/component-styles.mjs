// Guard for a strict Content Security Policy (`style-src 'self'`, no nonce): Pane components must not bring CSS
// that Angular writes into the page at runtime. All rules live in the shipped stylesheets under styles/.
//   - `styles`, `styleUrl` and `styleUrls` become <style> elements in <head>, which the policy blocks.
//   - So do a <style> element or a stylesheet <link> inside a template.
//   - A static `style` attribute in a template, a static `style` host binding, [attr.style] and
//     setAttribute('style', …) write the style attribute, which the policy blocks as well; bindings such as
//     [style.display] and element.style use the CSSOM and stay allowed.
//   - Templates stay inline (no templateUrl), so that this check sees them.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

/** Finds the CSS a component source would inject at runtime. Returns one message per finding. */
export function findRuntimeStyles(source) {
  const findings = [];
  for (const decorator of decorators(source)) {
    const key = /(?:^|[{,\s])['"]?(styles|styleUrls?)['"]?\s*[:,}]/.exec(decorator);
    if (key) findings.push(`declares ${key[1]}`);
    if (/(?:^|[{,\s])['"]?templateUrl['"]?\s*:/.test(decorator)) {
      findings.push('uses templateUrl (keep templates inline, so that the guard sees them)');
    }
    if (/\bhost\s*:\s*\{[^}]*?(?:^|[\s{,])['"]?style['"]?\s*:/m.test(decorator)) {
      findings.push('sets a static style on the host');
    }
    if (/\[attr\.style\]/.test(decorator)) findings.push('binds [attr.style]');
    if (/\sstyle\s*=\s*["']/.test(decorator)) {
      findings.push('has a static style attribute in its template');
    }
    if (/<style[\s>]|<link\b[^>]*\brel\s*=\s*["']?stylesheet/i.test(decorator)) {
      findings.push('has a <style> or a stylesheet link in its template');
    }
  }
  if (/setAttribute\(\s*['"]style['"]|HostBinding\(\s*['"]attr\.style['"]/.test(source)) {
    findings.push('writes a style attribute');
  }
  return findings;
}

/** The object literals of `@Component({…})` and `@Directive({…})`, up to the matching brace. */
function decorators(source) {
  const result = [];
  const start = /@(?:Component|Directive)\(\{/g;
  for (let match = start.exec(source); match; match = start.exec(source)) {
    let depth = 0;
    let i = match.index + match[0].length - 1;
    for (; i < source.length; i++) {
      if (source[i] === '{') depth++;
      else if (source[i] === '}' && --depth === 0) break;
    }
    result.push(source.slice(match.index, i + 1));
  }
  return result;
}

/** Library sources that ship in the package: every .ts file except tests and stories. */
export function librarySources(root) {
  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (/\.ts$/.test(entry.name) && !/\.(spec|stories)\.ts$/.test(entry.name))
        files.push(file);
    }
  };
  walk(root);
  return files.sort();
}

/** All findings of the library under `root`, as `relative/path.ts: message`. */
export function checkLibrary(root) {
  return librarySources(root).flatMap((file) =>
    findRuntimeStyles(readFileSync(file, 'utf8')).map(
      (message) => `${path.relative(root, file).split(path.sep).join('/')}: ${message}`,
    ),
  );
}
