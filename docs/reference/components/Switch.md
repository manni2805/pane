# Switch

On/off switch for settings that take effect immediately.

**Consumer provides:** `label` (required, for screen readers), `checked`/`onChange` or `defaultChecked`, `disabled`.

- Off: border and knob in `outline`. On: `accent` fill, knob in `on-accent`.
- Sits as `trailing` in a `ListRow` whose title labels it.
- Not for actions that take effect only with “Save” – then `Checkbox`.
