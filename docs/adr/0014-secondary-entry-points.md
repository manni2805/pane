# 0014 – Secondary entry points, one per component

- Status: accepted
- Date: 2026-12-12
- Deciders: the owner (@manni2805)

## Context and problem statement

Up to 0.2.x the package has one entry point and the build writes one module file, `fesm2022/manni2805-pane.mjs`. An app bundler (esbuild in the Angular application builder) tree-shakes inside that file, but it cannot split one module across chunks: as soon as an eagerly loaded file of the app imports anything from Pane, every Pane component the app uses anywhere, including those only used on lazy routes, lands in the app's initial chunk. In FinTrack the root component imports `PnToaster`; the production build of FinTrack's `develop` with the Pane of `develop` had 88 kB of Pane in `main` and an initial bundle of 534 kB, over its budget of 500 kB.

How does Pane ship its code so that an app loads only the components a page uses, without breaking the imports apps already have?

## Considered options

1. Keep one entry point; apps work around it with `@defer` and lazy routes.
2. Secondary entry points per component (`@manni2805/pane/button`, …); the primary entry `@manni2805/pane` re-exports them.
3. Secondary entry points per component; the primary entry exports only the shared core (breaking change).
4. Secondary entry points per group of components (forms, overlays, charts, navigation, …).

## Decision outcome

Chosen option 2, because it fixes the cause in Pane, keeps every existing import working and still lets an app import a single component directly. Option 1 cannot help: the components a lazy page uses are pulled into `main` by an unrelated import in the root. Option 3 breaks every app for no gain in size (see the measurement below). Option 4 leaves unused components of a group in the chunk and makes the grouping a second thing to maintain.

### Layout

| Entry point | Content | Public |
|---|---|---|
| `@manni2805/pane` | re-exports every public entry point below, exactly the names 0.2.x exported | yes |
| `@manni2805/pane/core` | `PANE_SPEC_VERSION`, icon paths and `IconName`, `PnI18n` and the built-in texts, shared types (`PnMaterial`, `PnChartFormat`, `PnChartSurface`) | yes |
| `@manni2805/pane/<component>` | one per folder `projects/pane/src/lib/<component>/`, named after the folder, for example `@manni2805/pane/button`, `@manni2805/pane/sheet` (`PnSheet`, `PnSheetComponent`, `PnSheetOffline`) | yes |
| `@manni2805/pane/internal/<part>` | building blocks the components share: `util`, `overlay`, `slide`, `chart`, `field` | no |

- **Build.** The library builder (ADR-0009) turns every key of `exports` in `projects/pane/package.json` whose target is a `.ts` file into an entry point; there is no `ng-package.json`. Each entry point gets `fesm2022/manni2805-pane-<name>.mjs` and `types/manni2805-pane-<name>.d.ts`, and the builder writes both into the `exports` of the published `package.json`. `styles/*` and `fonts/*` stay as they are.
- **Imports between entry points** use the package specifier (`import { PnIcon } from '@manni2805/pane/icon'`), never a relative path into another folder. `tsconfig.json` maps `@manni2805/pane/*` and `@manni2805/pane/internal/*` to `projects/pane/src/lib/*/index.ts` for the build, the unit tests and Storybook. The builder treats package specifiers as external; a relative import into another folder would instead make the bundler move the shared module into an extra chunk file. ESLint forbids such imports in library sources, and `tools/check-package.mjs` checks the built package (one module file per entry point, `exports` lists them all, the primary entry only re-exports).
- **No cycles.** Dependencies point one way: `core` ← `internal/util`, `internal/overlay`, `internal/slide`, `internal/chart`, `icon` ← `internal/field` ← components ← composite components (for example `app-shell` → `sidebar`, `tab-bar`).
- **Internal entry points** carry no compatibility promise; they may change in any release (versioning policy). They exist only because a component in another entry point needs them. The few internals a public entry point has to share are exported there with the `ɵ` prefix (`ɵPN_AVATAR_PARENT` and `ɵPnAvatarParent` from `avatar`, `ɵPnPaletteDots` from `palette-switch`) and are not re-exported by the primary entry. `ɵPnSlidePick` stays in the primary entry as before.
- **Specs and stories** may keep relative imports; they are not part of the package.

### Measurement

FinTrack `develop` (be19fe1), production build, Pane packed from this repository; initial total = `main` + `styles`:

| Pane | Imports in FinTrack | Initial total | `main` | Pane in `main` |
|---|---|---|---|---|
| `develop` (one entry point) | `@manni2805/pane` | 534.09 kB | 426.12 kB | 88.5 kB |
| secondary entry points | unchanged, `@manni2805/pane` | 497.44 kB | 389.48 kB | 42.7 kB |
| secondary entry points | switched to `@manni2805/pane/<component>` | 497.44 kB | 389.48 kB | 42.7 kB |

The primary entry re-exports from the secondary module files, so esbuild still drops every module whose exports are unused (`sideEffects` lists only CSS). Switching to the secondary entry points changes nothing; apps may use either. The Pane code left in FinTrack's `main` is what its eagerly loaded root and re-login dialog use.

The exported names and kinds of `@manni2805/pane` were compared with the TypeScript checker before and after the change: the same 118 names.

### Consequences

- Good: an app's chunks contain only the Pane components their pages use; nothing changes for existing imports, so this is not a breaking change.
- Good: the dependency between components is explicit in their imports and checked by ESLint and `tools/check-package.mjs`.
- Bad: a new component needs three more lines: `index.ts` in its folder, a key in `exports` and a line in `public-api.ts` (the `new-component-tdd` skill lists them).
- Bad: the package has about 70 module files instead of one, and the tarball grows from 398 kB to 446 kB (source maps, one header per file); the code an app loads does not grow.
- Bad: the internal entry points are visible in `exports`; only the documentation and the `internal/` path mark them as not public.
- Bad: the type declarations of the primary entry re-export the other entry points by subpath (`export * from "@manni2805/pane/core"`), and the per-folder `package.json` files the builder writes for older tools are not published (`.npmignore`). An app has to resolve types through `exports`, that is `moduleResolution` `bundler`, `node16` or `nodenext`; Angular 22 projects use `bundler`. With the old `node` (node10) resolution the single `.d.ts` of 0.2.x worked, the split one does not.
- Removing the re-exports from the primary entry would be a breaking change; it is not planned.

## More information

- [Angular component reference – import paths](../reference/angular-components.md)
- Angular Package Format: [entry points and code splitting](https://angular.dev/tools/libraries/angular-package-format)
- [ADR-0009](0009-angular-library-builder.md) – the library builder that builds the entry points
