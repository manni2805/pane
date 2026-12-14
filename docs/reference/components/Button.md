# Button

Pill-shaped button in five variants; `filled` is the one primary action of a screen.

**Consumer provides:** label as `children` (verb first, sentence case: “Book appointment”), `variant`, optionally `size`, `icon` or `trailingIcon`, `block` for full width, `loading` (shows a spinner and disables the button).

| Variant | Use |
|---|---|
| `filled` | Primary action, at most one per screen. `accent` with `on-accent`. |
| `glass` | Secondary action over content or media. |
| `tinted` | Secondary action in content, e.g. “Save for later”. |
| `plain` | Tertiary, in bars and sheets (“Cancel”). |
| `destructive` | Delete/remove – `danger` text on thick glass (`glass-thick`), never filled red. |

- Height `size-control-md` (44px); `sm` only in dense toolbars and section headers; `lg` + `block` for the final action at the bottom of the screen. If several buttons stack there, all are `lg` + `block` (3.15.0).
- An action for a section (“Add savings rate”) is `tinted` `sm` on the right of the section header – never `filled`, so that the one primary action of the screen stays unambiguous.
- Press feedback (3.7.0): the button lifts (scale 1.05, `lg`/`block` 1.02) with a light rim and springs back on release; filled and tinted with a sheen, `plain` with a hover background. With reduced motion only darkening.
- The label stays on one line and is truncated with “…” if needed – keep it short (check the German text, it is usually longer).
- A `block` button has the line to itself, so it wraps instead (3.22.0): a label that does not fit takes a second line, both about equally long and centred, and the button grows with it; only what does not fit on two lines is cut with “…”. With two lines the button keeps the corners it has with one, instead of growing rounder. A word breaks only when it is longer than the whole line. This is the safety net for 320px, large text and longer languages, not an invitation: choose a short label first. A label that fits on one line looks as before.
- Trailing icon (3.19.0): `trailingIcon` puts an icon after the label, for a button that opens a choice (`chevron-down`, e.g. the household switcher “Private ⌄”) or leads on. It is decorative, 20px like `icon`, and stays visible when the label is cut with “…”. A button has one icon, either before or after the label.
