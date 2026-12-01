# AppShell

The frame of an app: one navigation that appears as a `Sidebar` on desktop and as a `TabBar` on the phone.

**Consumer provides:** `items` or `sections` (as with the `Sidebar`), `value`/`onChange` or `defaultValue`, the content of the active area as `children`, optionally `header` and `footer` for the sidebar, `collapsed`, `material`, `bleed`.

- Below `breakpoint-lg` (840px): `TabBar` at the bottom as a floating capsule. From 840px: `Sidebar` on the left as a narrow rail, expanded from `breakpoint-xl` (1200px).
- The first five entries appear in the `TabBar`. What belongs in the navigation only on desktop gets `mobile: false` and is reachable another way on the phone (usually “Profile” or “More”). The opposite, `desktop: false`, keeps an entry in the `TabBar` only (3.14.0).
- The content gets page margins (`space-4`, from 600px `space-5`, from 840px `space-6`) and is at most `size-page-max` wide. With `bleed` it runs edge to edge, e.g. for maps or media.
- On the phone space is kept free at the bottom so that the last entry sits above the `TabBar`.
- The sidebar sits one layer above the `NavBar` (`layer-bar` + 1, since 3.15.0): the labels of the narrow rail appear in front of the header on hover, not behind it.
- Once per app, outermost. The `NavBar` of each area lives in the content.
