# Versioning and deprecation policy

Pane follows [Semantic Versioning 2.0.0](https://semver.org). The version is in `package.json`; every release is tagged `vX.Y.Z` on `main` and described in `CHANGELOG.md`. The package version is independent of the specification version ([ADR-0003](../adr/0003-package-version-independent-of-specification.md)).

## What counts as a breaking change

For a design system, the public API is more than TypeScript. A change is **breaking** (major version; minor version while in `0.x`) if an app that follows the docs can break or change its look without touching its code:

| Area | Breaking |
|---|---|
| Tokens | A CSS variable or token is renamed or removed; its meaning changes (e.g. a text colour becomes a background colour). |
| CSS classes and markup | A `pn-` class is renamed or removed; the DOM structure that apps style or test against changes. |
| Components | A selector, input, output, model or content slot is renamed or removed; an input type gets narrower; a **default value changes**. |
| Behaviour | Keyboard interaction, focus handling or ARIA roles change in a way assistive technology users notice. |
| i18n | A built-in text key in `PnTexts` is renamed or removed; formats change for a language. |
| Icons | An icon name is removed or renamed; `IconName` gets narrower. |
| Exports | Anything exported from `@manni2805/pane` (`public-api.ts`) or from a public entry point (`@manni2805/pane/core`, `@manni2805/pane/<component>`) is removed or renamed, or moves to another entry point; a public entry point is removed or renamed. Entry points below `@manni2805/pane/internal/` and names starting with `ɵ` are not API ([ADR-0014](../adr/0014-secondary-entry-points.md)). |
| Requirements | The supported Angular major, Node version for building, or browser support is reduced. |

**Not breaking** (minor): new components, inputs, tokens, icons, texts, classes; new optional behaviour. **Patch**: fixes that restore documented behaviour, visual fixes that match the specification.

A visual fix that brings a component *back in line with the specification* is a patch, even if screenshots in apps change – the specification is the contract.

## Commits

Breaking changes are marked with `!` after the type or scope and a `BREAKING CHANGE:` footer that says what breaks and how to migrate.

## Deprecation

1. A deprecated API keeps working and is marked with `@deprecated` in TSDoc (including the replacement), a note in the component doc and a `Deprecated` entry in the changelog.
2. Where possible, a development-mode console warning names the replacement.
3. It is removed in the **next major version at the earliest**, and not before **one minor release** has shipped with the deprecation. From 1.0.0 on, the deprecation period is additionally at least **3 months**.
4. The removal is listed in the migration guide `docs/migration/vX.md` of that major version.

While in `0.x`, breaking changes may land in minor versions; they are still announced in the changelog with migration notes.
