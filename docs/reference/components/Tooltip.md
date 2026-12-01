# Tooltip

Small label that shows the name of a control without text on pointer devices.

**Consumer provides:** `label` (short text), the control as `children`, optionally `side` (`top`, `bottom`, `start`, `end`; default `top`).

- Only repeats the name of a control that shows just an icon, or names a keyboard shortcut. Never something needed to operate – the tooltip never appears on touch. For that use a visible label, a help text at the field or a `Banner`.
- The control carries its name itself (`IconButton label`); the tooltip is hidden from screen readers.
- Appears when the pointer rests briefly on the control (about 400ms), and immediately on keyboard focus. It only fades in and out, without movement.
- Inverted like the selected `Chip`: `ink` fill, `bg` text, `radius-xs`, 8px gap to the control. One line, at most 240px wide – one to three words.
- At the edge of the window choose `side` so that the tooltip points into the window; it does not move aside by itself.
