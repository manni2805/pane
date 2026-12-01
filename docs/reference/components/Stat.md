# Stat

Key-figure card: a number, its name and optionally the change.

**Consumer provides:** `label`, `value` (fully formatted, with unit), optionally `delta` with `deltaTone` (`neutral` · `success` · `warning` · `danger`) and `hint` (period or comparison).

- The number is set in `numeral` and in the format of the language: “€1,284.50”, “4.2 km” / “1.284,50 €”, “4,2 km”. A string value is put into `Amount` automatically.
- `deltaTone` says whether the change is good – not whether it goes up. Falling expenses are `success`.
- The value always stays on one line and never wraps, not even before “€”.
- Several key figures go into a `StatGroup`: tiles grow with their value and move to the next line when space is short – on phones usually two side by side, from `breakpoint-md` up to four. The most important number first.
- One number per card. Trends and comparisons belong in a chart below.
