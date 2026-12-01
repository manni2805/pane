# TextField

Single-line input field with the label above the field and help or error text below.

**Consumer provides:** `label`, standard input props (`type`, `placeholder`, `value`, `onChange`…), optionally `hint`, `error`, `icon`.

- Label always visible, placeholder only as an example – never a replacement for the label.
- Label semibold in `ink`, hint and error below, regular in `ink-muted` or `danger` – so both stay distinguishable (applies to all fields: Select, DateField, TextArea).
- An error replaces the hint in the same place. Recommendation for live hints (“+€0.00 · Balance afterwards …”): always show them, even without input, so that the form does not jump while typing or on an error.
- Error: border and text in `danger`, preceded by a warning icon; the text says what to do.
- Fields sit on `bg` or `surface`, not on glass (exception: SearchField).
