# Stepper

Counter for small, exact quantities with minus and plus.

**Consumer provides:** `label` for screen readers, `value`/`onChange` or `defaultValue`, optionally `min` (default 0), `max` (default 99), `step`, `format` for the display.

- For quantities up to about 20: number of tickets, people, portions. Above that a `TextField` with a numeric keyboard.
- At the edge of the range the respective key is disabled, not hidden.
- Sits on the right of a `ListRow` (`trailing`) whose title names the quantity.
- Every key is 44px wide; the value is announced to screen readers on every change.
