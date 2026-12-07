# IconButton

Round glass button with an icon only – for navigation, media overlays and the floating primary-action button.

**Consumer provides:** `icon` (name or custom SVG), `label` (required, becomes the `aria-label`), optionally `variant="accent"` for a FAB, `variant="plain"` (only inside an `IconGroup`), `badge` (counter) with `badgeLabel` (text for screen readers, default “3 new” / “3 neu”).

- Default is `glass` with `material="thin"`; on photos the icon stays readable thanks to the blur. In glass bars (NavBar) it stays on thin glass.
- One size for all icon buttons (`size-control-md`, icon 20px) – including the close X in the sheet. `size="sm"` has been deprecated since 2.2.0 and renders like the default size.
- Counters as a number, never just a dot: accent capsule at the top right, “9+” from 10; the count is also in the `aria-label`.
- Disabled (since 3.17.3): 40 % opacity (`opacity-disabled`), no interaction.
- The default text for screen readers names the visible number (“9+ new” from 10, since 3.17.3), so that the visible label is part of the name (WCAG 2.5.3); keep it in a `badgeLabel` of your own, too.
- Press feedback (3.7.0): lifts (1.09) with a light rim and springs back on release; with reduced motion only darkening.
- Two actions side by side in the NavBar: as an `IconGroup` (one capsule), not as two separate circles.
- `accent` at most once per screen and never in addition to a `filled` button.
