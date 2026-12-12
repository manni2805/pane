# SectionHeader

The header of a section on a page: a title on the left and at most one action on the right (3.19.0).

**Consumer provides:** `title`, optionally `level` (heading level 2–6, default 2) and one action: `showAll` (what “Show all” shows, for its screen-reader label) with `onShowAll`, or an `action` of its own, e.g. a `tinted` `sm` `Button` “Add savings rate”.

- The title is a real heading. Level 2 – a section directly on the page – is set in `title-2`; levels 3–6 – a section inside a section or a card – in `title-3`, always in `ink`. The level-1 heading of a screen is the title in the `NavBar`.
- The title wraps and is never cut; the action keeps its width and stays on the right, centred to the title. `space-3` between title and action, `space-2` to the content below.
- At most one action. “Show all” is a `plain` `sm` button with the built-in text “Show all” (“Alle anzeigen”); its screen-reader label names what it shows and starts with the visible text: “Show all savings goals” (“Alle anzeigen: Sparziele”), so that several of them on a page stay distinguishable. An action that adds something to the section is `tinted` `sm`, never `filled` (see `Button`).
- A `List` under a section header has no `header` of its own: the section header replaces it.
