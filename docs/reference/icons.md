# Icons

Pane has 58 icons. In Angular use the `pn-icon` component (`<pn-icon name="search" />`); it draws the paths from `projects/pane/src/icons/pane-icons.ts` in the current text colour. Add your own icons with `PN_ICONS` ([how-to](../how-to/custom-icons.md)).

## SVG files

The SVG files in [`assets/icons/`](../../assets/icons/) are for design tools and native projects. From the specification:

All 58 icons of the `Icon` set as SVG files: 24px grid, stroke 1.75, round caps, no fill.

- The stroke is drawn in `ink` (light, `#10161c`) because an SVG file does not inherit the text colour. For dark mode use `ink` (dark), for active states `accent`.
- On the web always use the `Icon` component – it draws the same paths and follows the text colour. The files are for design tools and native projects.
- Don’t scale down until the stroke is thinner than 1.5px; below 16px leave the icon out.
- If an icon is missing: Lucide with stroke 1.75, on the same grid.

> Note: in the files of the specification 3.17.1, `trending-up`, `banknote` and `grid` use `currentColor` instead of `ink` for the stroke, and `more` is filled with `currentColor`. The files are kept unchanged.

## Names

`alert`, `arrow-left`, `arrow-left-right`, `arrow-right`, `banknote`, `bell`, `bookmark`, `calendar`, `camera`, `cart`, `check`, `check-circle`, `chevron-down`, `chevron-left`, `chevron-right`, `chevron-up`, `clock`, `close`, `coins`, `compass`, `copy`, `download`, `edit`, `error`, `eye`, `eye-off`, `filter`, `folder`, `globe`, `grid`, `heart`, `help`, `home`, `image`, `info`, `lock`, `logout`, `mail`, `menu`, `minus`, `moon`, `more`, `pause`, `pin`, `play`, `plus`, `refresh`, `search`, `send`, `settings`, `share`, `star`, `sun`, `trash`, `trending-up`, `user`, `wallet`, `wifi-off`
