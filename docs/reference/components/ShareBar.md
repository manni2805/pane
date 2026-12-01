# ShareBar

Shows how a whole splits into a few parts.

**Consumer provides:** `parts` (`label` and `value`, optionally `muted`) and `label` for screen readers, optionally `format` for values.

- Replaces pie and donut: lengths on a line can be compared, angles cannot. The list below gives each part’s value and share.
- Parts keep their order and get `data-1` to `data-6`. With more than six the five largest stay, the rest becomes “Other” in `data-muted`.
- What belongs to no category (“Unassigned”, “Freely available”) gets `muted: true`: neutral grey (`data-muted`) instead of a series colour. A grey part uses none of the six colours; the others keep their order. Grey parts come last.
- Only for parts that together make a whole. A single share (“3 of 5 GB”) is a `ProgressBar`, a comparison of independent quantities a `BarChart`.
- The bar is 8px high; 2px of surface lies between segments. Numbers are `ink`, never the segment colour.
- Display only: the list is legend and table at once; there is no tooltip.
