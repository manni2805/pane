# Tabs

Tabs for the sections of a page in the content area on desktop.

**Consumer provides:** `items` (`value`, short `label`, optionally `icon`, `badge`, `content`), `value`/`onChange` or `defaultValue`, `label` for screen readers.

- For sections of a page on desktop, e.g. “Overview”, “Bookings”, “Documents”. 2–5 equal views of the same data are a `Segmented`; the main navigation is `Sidebar` or `TabBar`.
- No tabs on phones: use `Segmented` there or spread the sections over separate screens.
- Sits on the content (`bg` or `surface`), never on glass. Inactive `ink-muted`; selected `ink`, stronger and with a 2px line in `accent` on the `separator` hairline – never colour alone.
- Labels stay on one line, one or two words. `badge` shows a count in `ink-muted`. If the tabs don’t fit the width, the bar scrolls horizontally.
- Behaves like a tab list: arrow keys, Home and End switch the tab. With `content` the component shows the panel below; without `content` the app renders the content itself.
- Motion (since 3.12.0): the underline springs from tab to tab.
