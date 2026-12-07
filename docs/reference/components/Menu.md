# Menu

Floating menu of thick glass with two to seven actions for one element.

**Consumer provides:** `items` (`label`, optionally `icon`, `shortcut`, `onSelect`, `destructive`, `disabled`), `label` for screen readers, `onClose`, `open` (true/false) and `anchor` (the trigger, usually an `IconButton` with `more`), optionally `align="start"`. With `open` the system places the menu over the trigger (since 3.6.1, as on iOS; in an `IconGroup` over the whole group), opens it upwards when space is short, keeps it on screen and closes it on a tap outside.

- Entries are verbs, sentence case: “Edit”, “Duplicate”. Icon on the right, optional – then on all entries.
- Destructive entries come last, in `danger`. Whoever deletes gets a `Dialog` or a `Toast` with “Undo” afterwards.
- Opening (since 3.6.0): the menu grows like glass out of its trigger. It starts at the trigger’s size at the matching corner and springs to full size; the entries appear one after another. Closing runs back quickly without overshoot. With reduced motion only fading.
- Press, drag and release (since 3.11.0): holding the trigger opens the menu; dragging onto an entry and releasing picks it.
- Arrow keys move through the entries, Escape calls `onClose`; after a choice the menu closes.
- As a context menu on desktop: on right-click pass `anchor={{ x, y }}` with the pointer position and `align="start"`. Keyboard shortcuts sit as `shortcut` on the right of the entry.
- Not for navigation between areas and not for picking from values – use `TabBar` or `RadioGroup`.
