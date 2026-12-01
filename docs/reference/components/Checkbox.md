# Checkbox

Checkbox for options that take effect only with “Save” or “Continue”, and for multiple selection.

**Consumer provides:** label as `children` (or `label` if no visible text sits next to it), `checked`/`onChange` or `defaultChecked`, optionally `indeterminate`, `disabled`, `name`, `value`.

- If a setting takes effect immediately, it is a `Switch`. If the options exclude each other, it is a `RadioGroup`.
- The label is phrased positively and is part of the hit area: “Receive newsletter”, not “No newsletter”.
- Off: border in `outline`. On: `accent` fill with a tick in `on-accent`. `indeterminate` shows a dash – for “Select all” when only some are selected.
- The row is at least `size-touch` high; long labels wrap.
