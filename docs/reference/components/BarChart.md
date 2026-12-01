# BarChart

Bar chart that compares quantities across categories.

**Consumer provides:** `categories`, `series` (`name` and `values`, one to six series) and `label` for screen readers; optionally `format` for values, `height`, `horizontal` and `highlight`.

- One series shows columns in `data-1`. Several series are stacked and coloured in the fixed order `data-1` to `data-6` – the colour belongs to the series, not the rank.
- `horizontal` is for rankings with long names: one series, the value sits at the bar. The order stays as supplied – sort descending.
- `highlight` emphasises one category, all others are `data-muted`. For “this month against the others”.
- The axis always starts at zero. Bars are rounded 4px at the data end; 2px of surface lies between segments.
- From two series the legend sits below the chart; text stays `ink` and `ink-muted`. Tapping or arrow keys show the values of a category; screen readers get the same numbers as a table.
- There are never more than six series: combine or use several charts. Shares of a whole are shown by `ShareBar`.
