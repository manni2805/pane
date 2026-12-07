# LineChart

Line chart that shows a trend over time.

**Consumer provides:** `categories` (points in time, in order), `series` (`name` and `values`, `null` for missing values) and `label` for screen readers; optionally `format` for values, `height` and `area`.

- For trends with one to six series, coloured in the fixed order `data-1` to `data-6`. From four lines it gets crowded: prefer several small charts.
- Lines are 2px; the last value carries a dot with a ring in the surface colour. If a value is missing, the line is interrupted there – nothing is estimated.
- One axis, always. Two quantities with different units are two charts, one below the other.
- `area` puts a light area under the line for a single series. Only for quantities that start at zero.
- Tapping, pointing or the arrow keys put a line on a point in time and show all values there. From two series the legend sits below the chart; screen readers get the numbers as a table.
- Grid lines are `separator`, axis text `ink-muted`. Status colours don’t appear in the chart. Number and date formats follow `<html lang>` (since 3.17.0).
