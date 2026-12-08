# 0013 – Component CSS lives in components.css, no styles at runtime

- Status: accepted
- Date: 2026-12-08
- Deciders: the owner (@manni2805)

## Context and problem statement

FinTrack serves a Content Security Policy with `style-src 'self'`, without `'unsafe-inline'` and without a nonce (FinTrack ADR 0021). Up to 0.1.x, 27 Pane components declared `styles` in their decorator: host elements that are blocks, empty slots that are hidden, a few rules for icons inside `pn-icon`. Angular writes those into `<style>` elements in `<head>` at runtime, and the policy blocks them. Seven hosts also had a static `style` (`display: contents` on six of them, a margin on the chart legend) and three templates a static `style` attribute; Angular writes both with `setAttribute('style', …)`, which the same policy blocks as well (`style-src-attr` falls back to `style-src`). Under that policy the components lost these rules: a card became inline, empty slots took room, `pn-icon` and the form controls became boxes in the layout.

How does Pane ship the CSS of its components so that it works with a strict policy, without asking apps for a nonce or `'unsafe-inline'`?

## Considered options

1. Keep the component `styles` and ask apps to pass a nonce (`CSP_NONCE` / `ngCspNonce`).
2. Move the rules into a new stylesheet (`styles/angular.css`) that apps add next to `components.css`.
3. Move the rules to the end of `components.css`, as a section of its own, and replace static style attributes by classes and rules.

## Decision outcome

Chosen option 3, because apps already load `components.css` and change nothing, the rules keep their order relative to the rest of `tokens.css` and `components.css` (Angular added the component styles after the global stylesheets, so the end of the file comes closest) and no nonce has to travel from the server into the app.

- No Pane component or directive declares `styles`, `styleUrl` or `styleUrls`, sets a static `style` on its host or has a static `style` attribute in its template. Bindings such as `[style.display]` stay allowed: Angular sets them through the CSSOM, which the policy does not restrict.
- The rules live in the last section of `components.css` (“Angular components: host elements and parts”). Hosts are matched with `:where()`, so any class of the app beats them; no new `!important`.
- `tools/component-styles.spec.mjs` fails when a library source brings CSS that Angular would write at runtime. `e2e/csp.spec.ts` opens every component story with `style-src 'self'` and fails on any violation caused by Pane.
- The unit tests load `components.css` into jsdom (`projects/pane/test-setup.ts`), as an app does.

### Consequences

- Good: Pane works with `style-src 'self'`; apps need no nonce, no hash and no `'unsafe-inline'` for it.
- Good: the CSS of a component is in one place, next to its `pn-` classes, and is cached with the stylesheet.
- Bad: `components.css` is no longer exactly the stylesheet of the specification; its last section belongs to the Angular port. It is marked as such and documented here.
- Bad: a component can no longer bring a rule of its own; a new rule goes into `components.css`, and the guard test says so.
- Changed for apps: the rules used to come after the app's own global CSS and the seven host styles were inline, which beats every rule. Now they sit inside `components.css`, usually before the app's CSS, so an app rule of the same weight wins a tie it used to lose, and an app rule that sets `display` on `pn-icon` and the other `display: contents` hosts now applies. The same goes for rules of `components.css` itself: in the sidebar rail, a second `pn-icon` in the header or footer is now hidden as the rail rule intends.
- Changed for apps: the rules used to be in the page only once a component that declared them had rendered; now they always are, so they also apply to plain `pn-` markup (for example `--pn-inset: 58px` on a `.pn-row` with an icon, the hidden empty slots).

## More information

- [How to use Pane with a strict Content Security Policy](../how-to/use-with-a-strict-csp.md)
- Angular: [security – Content security policy](https://angular.dev/best-practices/security#content-security-policy)
