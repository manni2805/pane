# Carousel

Lets you swipe through a few slides of the same kind.

**Consumer provides:** the slides as `children` and a `label` for screen readers; optionally `index` with `onChange` (or `defaultIndex`), `peek` (the next slide peeks in at the edge) and `dots` (on by default).

- For two to seven slides of the same kind: product photos, onboarding, offers. More content belongs in a `List` or a grid.
- Never for something nobody may miss – very few people see the second slide. Important things go directly on the page.
- No auto-advance. The slide changes only by swiping, arrow keys or the arrows.
- With `peek` you can see there is more; without `peek` only the `PageDots` show it, so turn `dots` off only if the app shows the position itself.
- `space-3` lies between slides. The slides bring their own rounding (`radius-lg`) and surface, for example as a `MediaTile`. The arrows on thin glass appear only with mouse or trackpad.
