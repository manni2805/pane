# Pane

Pane is the shared design system of a collection of self-hostable, open-source everyday apps. The first app to use it is FinTrack.

This repository will contain Pane as an Angular library: design tokens, styles, icons, internationalisation (`de` / `en`) and accessible standalone components.

> **Status:** early setup. The API is not stable yet (versions `0.x`). The package implements the Pane specification 3.20.0.

## Installation

```sh
pnpm add --save-exact @manni2805/pane
```

Add the two stylesheets of the package to the `styles` of your application in `angular.json`; they hold all of Pane's CSS, and the components bring none of their own:

```json
"styles": [
  "node_modules/@manni2805/pane/styles/tokens.css",
  "node_modules/@manni2805/pane/styles/components.css"
]
```

`tokens.css` defines the CSS variables and loads the Geist fonts of the package; `components.css` holds the `pn-` classes. Pane works with a strict Content Security Policy (`style-src 'self'`, no `'unsafe-inline'`, no nonce) – see [How to use Pane with a strict CSP](docs/how-to/use-with-a-strict-csp.md). The [getting started tutorial](docs/tutorials/getting-started.md) shows the first component.

## License

Apache License 2.0 – see [LICENSE](LICENSE) and [NOTICE](NOTICE).
The bundled Geist fonts are licensed under the SIL Open Font License 1.1.
