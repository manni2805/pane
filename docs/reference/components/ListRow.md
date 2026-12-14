# ListRow

A row in a `List`: title, optionally subtitle, icon, value, switch or chevron.

**Consumer provides:** `title`, optionally `subtitle`, `icon` (+ `iconColor` for a filled tile), `value`, `trailing`, `chevron` (makes the row a button), `onClick`, `selected`, `disabled`.

- Minimum height `size-touch`; the separator starts after the icon.
- Chevron only when the row navigates. For selection in lists: `selected` + a tick as `trailing`; the row then sits on `accent-tint`, all texts in `ink`.
- Title on one line with “…”, subtitle at most two lines (since 2.6.0).
- Disabled (3.19.0): `disabled` marks a row that is unavailable for now, e.g. a choice that needs a connection while offline. The row fades to `opacity-disabled` like every disabled control, takes no tap, click or focus; a row that is a button is announced as unavailable (a disabled button with `aria-disabled`), a static row is only faded. It stays in the list and readable – disabled, not hidden (brand book, offline). Controls in `trailing` are disabled by the app; the reason is named nearby, e.g. in the offline line of a sheet.
