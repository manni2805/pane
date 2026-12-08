# Segmented

Switch between 2–5 equal views of the same data.

**Consumer provides:** `options` (`value`, short `label`, optionally `lang`), `value`/`onChange` or `defaultValue`, `label` for screen readers.

- The thumb glides with a spring (`--pn-spring`) – no jump.
- Since 3.4.0: selecting also by sliding – put a finger down, drag sideways, release. The thumb follows the finger and lifts like glass; the selection happens on release. Tapping still works.
- Selected (since 2.6.0): thumb in `accent-tint`, text `ink` and semibold. The `outline` border stays so that the outline has ≥3:1 on `bg` too. The `Chip` keeps selecting inverted: it sets a filter, the Segmented only switches the view.
- Behaves like a radio group: arrow keys change the selection.
- Disabled (since 3.17.2): the whole group fades to `opacity-disabled` (`pn-seg-disabled`), no interaction, `aria-disabled` on the group.
- Not for navigation between different areas; use the TabBar for that.
- Language switch (3.18.0): each option shows its language in its own spelling (“Deutsch”, “English”) and names it in `lang`; the option carries the `lang` attribute, so that screen readers pronounce the label in its language.
