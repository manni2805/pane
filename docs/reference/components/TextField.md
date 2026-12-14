# TextField

Single-line input field with the label above the field and help or error text below.

**Consumer provides:** `label`, standard input props (`type`, `placeholder`, `value`, `onChange`…), optionally `hint`, `error`, `icon`, `prefix`, `suffix`, `describedBy`.

- Label always visible, placeholder only as an example – never a replacement for the label.
- Label semibold in `ink`, hint and error below, regular in `ink-muted` or `danger` – so both stay distinguishable (applies to all fields: Select, DateField, TextArea).
- An error replaces the hint in the same place. Recommendation for live hints (“+€0.00 · Balance afterwards …”): always show them, even without input, so that the form does not jump while typing or on an error.
- Error: border and text in `danger`, preceded by a warning icon; the text says what to do.
- Fields sit on `bg` or `surface`, not on glass (exception: SearchField).
- Prefix and suffix (3.18.0): a short text inside the field before or after the value (`pn-field-affix`), same size as the value, in `ink-muted`, `space-1` from the value. An amount field shows the currency sign instead of an icon: in English before the amount (“€12.50”), in German after it (“12,50 €”). The value stays the number without the sign. Screen readers hear the sign once, as the start of the field's description (after name and role, before the hint); the visible sign is hidden from reading in sequence. Users who switch descriptions off do not hear it, so a unit that matters more than the currency (“Interest rate in %”) also belongs in the label. A tap on it focuses the input.
- Further descriptions (3.19.0): `describedBy` takes the ids of elements outside the field that describe it, e.g. a checklist of password rules below the field. The field keeps its own description first (prefix, suffix, hint or error) and appends these ids in the given order; the elements stay where the app puts them.
