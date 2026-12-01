# TabBar

Floating glass capsule for the main navigation, 3–5 destinations.

**Consumer provides:** `items` (`value`, short `label`, `icon`, optionally `badge` as a counter with `badgeLabel` for screen readers), `value`/`onChange` or `defaultValue`, optionally `material` (default `regular`; `thick` over images or video). The app positions it: `space-4` from the edge, above the home-indicator safe area.

- Active tab: `accent` on an opaque `accent-tint` pill, not just a change of the icon colour – readable over any background. Since 3.4.0 the pill is a thumb of its own that glides to the new tab with a spring.
- Since 3.4.0: switching also by sliding across the bar. The thumb lifts like glass, follows the finger, and the tab beneath it is highlighted. Navigation happens only on release.
- On desktop the `Sidebar` takes over; `AppShell` switches automatically from 840px.
- Labels always visible, one word, at most about 10 characters; longer ones are truncated (check the German labels).
- The bar is a `nav`; the active entry carries `aria-current="page"`.
- Counters (unread notifications, entries that need action) as a number on the icon – the same `badge` as in the `Sidebar`; `AppShell` passes it to both. Never just a coloured dot.
- Content needs enough padding at the bottom (`size-tabbar` + `space-6`) so that the last entry scrolls free.
