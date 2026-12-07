# NavBar

Header bar of a screen made of glass – large with a `large-title` at the start of the scroll, compact (`inline`) after scrolling or on sub-pages.

**Consumer provides:** `title`, optionally `subtitle` (large only), `heading` (default true), `leading` (back), `trailing` (at most two actions), `mode`, `material` (default `regular`; `thick` over images or video). The app controls the scroll behaviour (large → compact) and the safe-area padding at the top.

- Content scrolls *under* the bar – that is exactly why it is made of glass.
- Actions in the bar are `plain` buttons or IconButtons, not `filled` buttons. Two icons side by side as an `IconGroup`.
- Large title without `leading` (tab root): the actions sit on the right at the height of the title, not in a row of their own above it.
- Sub-pages (detail pages): compact bar (`mode="inline"`) with back (`IconButton` with `chevron-left`), centred title and actions. At the very top without a bar surface; the glass surface fades in after about 24px of scrolling (default since 3.15.0, as in FinTrack).
- The title is a level-1 heading (3.15.0): large as `h1`, compact with `role="heading"`. If an app shows two bars at once (e.g. one for scrolling), the second gets `heading={false}`.
- The large title never breaks inside a word (3.15.0). Below 360px width the actions sit in a row of their own above the title, so that long titles such as “Freistellung” stay whole.
- `floating` (2.3.0, `mode="inline"` only, for sub-pages, optional): no bar. `leading` (back as an `IconButton` with `chevron-left`), title and `trailing` float as three glass chips directly on the content; the title sits in a chip of `glass-thin`, centred and truncated with “…” when space is short. Tab roots keep the large title; on scroll the app switches to the compact bar (a capsule from 840px); `floating` has no effect with `mode="large"`. `trailing` is an `IconGroup` or a single `IconButton`; a text button such as “Edit” becomes an icon (`edit`) with a `Tooltip`. The app sets the width of the content column; the content scrolls under the chips.
- From 840px (without `floating`): the compact bar becomes a floating glass capsule (`radius-xl`, `glass-edge`, `shadow-float`) above the content column – the app makes it as wide as the column with `space-3` gap at the top. The large title sits there on `bg` without a glass surface.
