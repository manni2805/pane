# ProgressBar

Progress bar for processes and goals whose share is known.

**Consumer provides:** `label` for screen readers, `value` and optionally `max` (default 1). Without `value` the bar is indeterminate.

- For uploads, steps of a flow, budgets, storage. If nothing is measurable, use the `Spinner`.
- The share also appears as text next to it (“3 of 5”, “64%”) – the bar alone is imprecise.
- Fill in `accent` on a track in `separator`. Overruns (budget exceeded) are shown by a `Badge` next to it, not by another bar colour.
- With “Reduce motion” the indeterminate bar pulses instead of travelling.
