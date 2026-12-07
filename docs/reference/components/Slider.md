# Slider

Slider for a value in a range where the feel matters more than the exact number.

**Consumer provides:** `label` for screen readers, `min`, `max`, optionally `step`, `value`/`onChange` or `defaultValue`, `valueText` (the value in words, e.g. “70 percent”).

- For volume, brightness, radius, budget range. For exact quantities the `Stepper`, for exact numbers a `TextField`.
- The current value is visible next to or above it, with its unit.
- Filled track in `accent`, empty track in `outline`; the handle is 28px, the hit area 44px high.
- Full width of the content, never squeezed into a row next to other controls.
