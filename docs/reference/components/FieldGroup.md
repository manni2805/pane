# FieldGroup

Visible label above a group of controls that have no label of their own: chips, `Segmented`, `RadioGroup`, `Stepper`, `Slider`.

**Consumer provides:** `label`, the controls as `children`, optionally `hint` or `error` below.

- The same label as with `TextField`, `Select`, `DateField` and `TextArea`: 13px, semibold, `ink`. So a form reads the same throughout – input labels are never grey and never home-made.
- Spacing: label `space-1` above the first element, `space-2` between the elements of the group. If another field follows, the normal field gap `space-4` applies.
- For screen readers the group is named with this label; an error replaces the hint in the same place.
- When: in a form, when the choice answers a question (“Type”, “Date”, “End”, “Unit”). Not for view switches and filters above a list (month / list, all / paid in) and not when a section header already sits above it.
- A single field with `label` needs no FieldGroup.
