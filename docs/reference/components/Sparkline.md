# Sparkline

A small line without axes that shows the direction next to a number.

**Consumer provides:** `data` (numbers in chronological order) and `label` (a sentence for screen readers naming the direction), optionally `area`, `muted`, `width` and `height`.

- Always next to the number, never alone: the number carries the value, the line only the direction. For readable values it is a `LineChart`.
- The line is `data-1`, 2px, with a dot at the last value. `muted` sets it to `data-muted` – for numbers that are not supposed to move.
- `area` puts a light area under the line. Only for quantities that start at zero.
- No axes, no labels, no tooltip. `label` replaces the picture for screen readers (“Revenue over the last twelve months, rising”).
- Whether a change is good is said by `delta` in the `Stat`, not by the colour of the line. Status colours don’t appear in the chart.
