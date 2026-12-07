# Breadcrumb

Path through deep hierarchies on desktop.

**Consumer provides:** `items` (`label`, plus `href` or `onClick`) from the top level to the current page, optionally `label` for screen readers (default “Path”).

- Only on desktop and only from three levels deep. On phones the back button in the `NavBar` is the path.
- The last entry is the current page: `ink`, stronger, not a link. All before it are links in `ink-muted`; under the pointer they are underlined and `ink`.
- Sits above the page title on `bg` or `surface`, not on glass. Separators are `chevron-right` in `ink-subtle`.
- Entries stay on one line and are truncated with “…” from about 200px. When space runs out, the front levels shrink first; the row never wraps.
