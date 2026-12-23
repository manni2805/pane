# Reference

Look-up material for Pane. Storybook shows every component live with all variants.

| Page | Content |
|---|---|
| [Components](components/) | One page per component (63 pages from the specification 3.22.0 and `SortableList`, which the package adds): what the consumer provides and the rules of use. |
| [Angular components](angular-components.md) | Inputs, outputs and slots of every Angular component (65), ordered by use in FinTrack. |
| [Tokens](tokens.md) | All design tokens with light and dark value and usage. |
| [Icons](icons.md) | The 58 icons, the SVG files and how to add your own. |
| [Brand assets](brand-assets.md) | Logo, mark and app icons. |
| [Storybook plan](storybook-plan.md) | Structure of the Storybook and the visual comparison. |
| [Specification changelog](spec-changelog.md) | History of the Pane specification 1.0.0 – 3.22.0 (the package has its own `CHANGELOG.md`). |

## Source and changes

The component pages, `angular-components.md`, `storybook-plan.md` and `spec-changelog.md` are taken unchanged from the Pane specification 3.17.1 (checked byte-for-byte against the reference artifact). Edits since: one link in `AppearanceSettings.md` points to `PaletteSwitch.md` instead of the artifact's folder layout; the specification versions from 3.17.2 on are maintained here; `spec-changelog.md` lists what they changed (see the specification changelog).

`styles/tokens.json` differs from the specification in three `usage` texts, which were German and are translated (`title-3`, `radius-sm`, `layer-dialog`); the tokens and values are unchanged.

`PnIcon` types `name`, and `PnButton` types `icon`, as `IconName | (string & {})` instead of `IconName` (`angular-components.md`): app icons from `PN_ICONS` have names outside `IconName`, and editors still suggest the built-in names.

## Known gaps of the specification

- `SortableList` is in the package but not in the specification 3.22.0 ([ADR-0015](../adr/0015-sortable-list-as-its-own-component.md)).
- `angular-components.md` lists 65 components, the specification has 63 pages: `SortableList` is an addition of the package; `MultiSelect`, `AvatarGroup` and `Toaster` have no page of their own (they are described with `Select`, `Avatar` and `Toast`); `AppearanceSettings` and `PaletteSwitch` have pages but no types in `index.d.ts` (the API of the port is in `angular-components.md`).
- In the icon SVG files, `trending-up`, `banknote` and `grid` use `currentColor` instead of `ink` (see [icons](icons.md)).
