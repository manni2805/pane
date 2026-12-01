# Icon

Line icon set with 58 icons (24px grid, stroke 1.75, round caps), also used internally by the components.

**Consumer provides:** `name`, optionally `size`, `label` (only when the icon alone carries meaning).

- For more icons: Lucide (same geometry, set the stroke to 1.75) or SF Symbols / Material Symbols “Outlined” natively.
- The same icons are available as SVG files under Assets › Icons – for design tools and native projects.
- Added in 2.6.0: `trending-up` (securities, price trend) and `banknote` (savings account, cash).
- Added in 3.2.0: `grid` (four tiles) for layout and arrangement, e.g. the menu item “Layout”.
- Added in 3.15.0: `arrow-left-right` (deposits and withdrawals, transactions) and `coins` (cash, coins).
- Added in 3.16.0: `wifi-off` (offline).
- An icon carries exactly one meaning within an app. An amount field needs no icon – the currency sign is in the field.
- Icons inherit `currentColor`: `ink` by default, `accent` only when active.
