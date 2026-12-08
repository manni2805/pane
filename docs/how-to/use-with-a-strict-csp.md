# How to use Pane with a strict Content Security Policy

Pane works with a policy that allows styles only from your own origin:

```http
Content-Security-Policy: default-src 'self'; style-src 'self'
```

You need no `'unsafe-inline'`, no nonce and no hash for Pane.

## What you do

1. Add the stylesheets of the package to the `styles` of your application in `angular.json` (see [Getting started](../tutorials/getting-started.md)):

   ```json
   "styles": [
     "node_modules/@manni2805/pane/styles/tokens.css",
     "node_modules/@manni2805/pane/styles/components.css"
   ]
   ```

   The Angular build emits them as a `styles-….css` file that `index.html` links: a stylesheet from your origin, which `style-src 'self'` allows. `tokens.css` loads the Geist fonts from the same place (`font-src 'self'`, or `default-src 'self'`).

2. Switch off the inlining of critical CSS in the production configuration. By default the Angular build copies the CSS needed for the first paint into a `<style>` element of `index.html`, which `style-src 'self'` blocks, and loads the stylesheet with an inline `onload` handler, which a `script-src` without `'unsafe-inline'` blocks as well. Scripts, fonts and the minification of the styles stay on by default.

   ```json
   "configurations": {
     "production": {
       "optimization": { "styles": { "inlineCritical": false } }
     }
   }
   ```

3. Keep your own components free of inline CSS as well, if your policy has to stay this strict: no `styles` or `styleUrl` in a component (Angular writes them into `<style>` elements) and no static `style="…"` attribute in a template. Put the rules into a global stylesheet. Bindings such as `[style.width.px]` are fine.

## Why it works

- No Pane component brings CSS of its own. The rules for host elements and empty slots are part of `components.css` (its last section, [ADR 0013](../adr/0013-no-runtime-component-styles.md)).
- Pane sets styles only through property bindings (`[style.…]`) and `element.style`, which go through the CSSOM. A policy restricts `<style>` elements and `style` attributes, not the CSSOM.
- A test in the repository fails if a component declares `styles`, `styleUrl` or `styleUrls` or a static `style`, and a Playwright test opens every component story with `style-src 'self'` and fails on any violation during its first render (states such as an open menu are covered by the source check).

## Check your app

Open the browser's developer tools on a page with your policy. A blocked style shows up in the console as “Refused to apply inline style because it violates the following Content Security Policy directive: "style-src 'self'"”. With `'report-sample'` in the policy, the report shows the first characters of the blocked CSS, which tells you where it comes from.
