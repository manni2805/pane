# Sidebar

Glass side bar for the main navigation on desktop – the counterpart of the `TabBar` on the phone.

**Consumer provides:** `items` (`value`, `label`, `icon`, optionally `badge`, `href`) or `sections` (`title`, `items`), `value`/`onChange` or `defaultValue`, optionally `header` (mark and name of the app), `footer` (account), `collapsed`, `material`. Normally it sits inside an `AppShell`, which controls position and width.

- From `breakpoint-lg` (840px) it replaces the `TabBar`. Up to `breakpoint-xl` (1200px) it is a narrow rail with icons only, above that expanded with labels. `collapsed` fixes one of the two forms.
- Active entry: `accent` on an `accent-tint` pill, like the active tab. Counters on the right as a `badge` in an `accent` capsule (number in `on-accent`), as on `TabBar` and `IconButton`; short, a number, never just a dot (since 2.6.0).
- At most seven entries per group, groups with a short title. One word per label; in the narrow rail it appears on hover and on keyboard focus.
- Switching household, account or workspace belongs at the top of the expanded sidebar (from 1200px). In the narrow rail (840–1199px) its name does not fit: there it sits below the page title as on the phone, and the rail shows no button of its own for it. Never in two places at once (since 3.15.0).
- In the header and footer of the narrow rail only the first element stays visible – so put the mark or `Avatar` first, then the name.
- It sits on `bg` with `space-3` gap to the edge. If an image runs underneath, `material="thick"`.
