# RadioGroup

Choice of exactly one option out of two to six, one below the other.

**Consumer provides:** `options` (`value`, `label`, optionally `disabled`), `value`/`onChange` or `defaultValue`, `label` for screen readers, optionally `name` and `disabled`.

- For options with longer labels or that need explaining. Two to five short, equal views are a `Segmented`.
- One option is preselected if there is a sensible default.
- Selected: border and dot in `accent`. Not selected: border in `outline`.
- Arrow keys change the selection; every row is at least `size-touch` high.
- More than six options belong in a `List` with tick rows on a page of its own.
