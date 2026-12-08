import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { checkLibrary, findRuntimeStyles } from './component-styles.mjs';

const component = (meta) =>
  `import { Component } from '@angular/core';\n@Component({\n${meta}\n})\nexport class X {}\n`;

describe('findRuntimeStyles', () => {
  it('finds styles, styleUrl and styleUrls', () => {
    expect(
      findRuntimeStyles(component(`  selector: 'pn-x',\n  styles: ':host { display: block; }',`)),
    ).toEqual(['declares styles']);
    expect(findRuntimeStyles(component(`  styleUrl: './x.css',`))).toEqual(['declares styleUrl']);
    expect(findRuntimeStyles(component(`  styleUrls: ['./x.css'],`))).toEqual([
      'declares styleUrls',
    ]);
  });

  it('finds a static style on the host and in the template', () => {
    expect(
      findRuntimeStyles(component(`  host: { class: 'pn-x', style: 'display: contents' },`)),
    ).toEqual(['sets a static style on the host']);
    expect(findRuntimeStyles(component("  host: { 'style': 'margin: 0' },"))).toEqual([
      'sets a static style on the host',
    ]);
    expect(
      findRuntimeStyles(component('  template: `<span style="display: contents"></span>`,')),
    ).toEqual(['has a static style attribute in its template']);
    expect(findRuntimeStyles(component("  host: { '[attr.style]': 'css()' },"))).toEqual([
      'binds [attr.style]',
    ]);
  });

  it('allows style bindings through the CSSOM and the word style elsewhere', () => {
    const allowed = component(
      [
        `  host: { '[style.display]': 'shown() ? null : "none"', '[style.--pn-drag]': 'drag()' },`,
        '  template: `<span [style.width.px]="w()"></span>`,',
      ].join('\n'),
    );
    expect(findRuntimeStyles(allowed)).toEqual([]);
    expect(
      findRuntimeStyles("const f = new Intl.NumberFormat('en', { style: 'percent' });"),
    ).toEqual([]);
  });

  it('finds them in a one-line decorator and as a shorthand property', () => {
    expect(findRuntimeStyles("@Component({ selector: 'x', styles: '' })\nclass X {}")).toEqual([
      'declares styles',
    ]);
    expect(findRuntimeStyles('@Component({ selector: "x", styles })\nclass X {}')).toEqual([
      'declares styles',
    ]);
    expect(findRuntimeStyles("@Component({ 'styleUrl': './x.css' })\nclass X {}")).toEqual([
      'declares styleUrl',
    ]);
  });

  it('finds a style attribute in single quotes and after a binding with a >', () => {
    expect(
      findRuntimeStyles(component("  template: `<span style='display: contents'></span>`,")),
    ).toEqual(['has a static style attribute in its template']);
    expect(
      findRuntimeStyles(
        component('  template: `<span [class.x]="a > b" style="margin: 0"></span>`,'),
      ),
    ).toEqual(['has a static style attribute in its template']);
  });

  it('finds <style> and stylesheet links in a template', () => {
    expect(
      findRuntimeStyles(component('  template: `<style>p { margin: 0 }</style><p></p>`,')),
    ).toEqual(['has a <style> or a stylesheet link in its template']);
    expect(
      findRuntimeStyles(component('  template: `<link rel="stylesheet" href="x.css" />`,')),
    ).toEqual(['has a <style> or a stylesheet link in its template']);
  });

  it('finds style attributes written by code anywhere in the file', () => {
    expect(findRuntimeStyles("el.setAttribute('style', 'display: none');")).toEqual([
      'writes a style attribute',
    ]);
    expect(findRuntimeStyles("@HostBinding('attr.style') css = '';")).toEqual([
      'writes a style attribute',
    ]);
    expect(
      findRuntimeStyles("el.setAttribute('aria-label', 'x'); el.style.display = 'none';"),
    ).toEqual([]);
  });

  it('refuses an external template, which it cannot check', () => {
    expect(findRuntimeStyles(component("  templateUrl: './x.html',"))).toEqual([
      'uses templateUrl (keep templates inline, so that the guard sees them)',
    ]);
  });

  it('looks into directives too', () => {
    expect(
      findRuntimeStyles(`@Directive({\n  host: { style: 'display: block' },\n})\nclass D {}`),
    ).toEqual(['sets a static style on the host']);
  });
});

describe('the library', () => {
  it('brings no CSS that Angular writes into the page at runtime (CSP style-src self)', () => {
    const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../projects/pane/src');
    expect(checkLibrary(root)).toEqual([]);
  });
});
