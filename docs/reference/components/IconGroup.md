# IconGroup

One glass capsule with up to two icon buttons – for example notifications and create at the top right of the `NavBar`.

**Consumer provides:** `label` (name of the group for screen readers, e.g. “Actions”), one or two `IconButton` with `variant="plain"` as `children`, optionally `material` (default `thin`).

- The capsule is the glass; the buttons inside have no surface of their own – never glass on glass.
- Every button is as large as the capsule is high: 44 × 44px (`size-control-md`, compact 36px). With two buttons the capsule is 88px wide (since 3.15.0; previously 40px buttons with padding).
- Every button stays a button of its own with its own `label` and, on desktop, a `Tooltip`; keyboard and screen readers reach them individually.
- At most two icons, the more important one first. More actions belong in a `Menu` behind a `more` button labelled “More actions” – not “More” if a tab already has that name.
- No `accent` in the group – the primary action of the screen lives in the content.
- A single action: a single `IconButton`, as long as no header of the app has two actions. If any screen of the app has two (e.g. notifications + create), the single icon (notifications only) also sits in an `IconGroup` so that all headers have the same shape (since 2.6.0).
- Counters (unread notifications) via `badge` on the `IconButton`.
