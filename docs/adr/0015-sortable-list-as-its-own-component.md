# 0015 – A sortable list as a component of its own

- Status: accepted
- Date: 2026-12-22
- Deciders: the owner (@manni2805)

## Context and problem statement

Apps need lists whose order people choose; the first is FinTrack, where the sections of a page can be arranged. The specification 3.22.0 has no such list. Dragging needs pointer handling, scrolling at the edge, keyboard support and announcements, and it must work inside a sheet.

Where does this go, and how do people without a steady pointer use it?

## Considered options

1. `pn-list` gets an input `sortable`, `pn-list-row` a handle.
2. An entry point of its own, `@manni2805/pane/sortable-list`, with `pn-sortable-list` and `pn-sortable-row`, on the classes of the list.
3. A directive on `pn-list`, with a handle the app puts into `pnTrailing`.
4. The drag and drop module of the Angular CDK.

## Decision outcome

Chosen option 2.

- `pn-list` and `pn-list-row` are on almost every page of an app. With option 1 each of these pages would load the drag code and the menu, which the entry points of [ADR-0014](0014-secondary-entry-points.md) are there to avoid.
- A list row can be a button as a whole, and such a row must not contain another control. A sortable row is never a button, so the two rules do not meet in one component.
- Option 3 leaves the name of the handle, its size and its place to every app. Option 4 is a new dependency and has no keyboard support for sorting.

The app owns the order. The component reports `{ from, to }` and never moves an element itself; it shows what the app renders in answer. During a drag the rows are only displaced with `translate`.

### The handle is also a menu button

A tap on the handle, Enter or Space opens a menu with “Move up”, “Move down”, “Move to the top” and “Move to the bottom”. Our [accessibility policy](../policies/accessibility.md) asks for WCAG 2.2 AA, and criterion 2.5.7 wants a way without dragging that needs only a single pointer; the arrow keys do not count. Screen readers need it as well: on a phone there are no arrow keys, and on a desktop the reading mode keeps them for itself.

### Consequences

- Good: pages with ordinary lists do not grow.
- Good: every way of moving a row ends in the same event and the same announcement.
- Bad: `pn-sortable-row` repeats the markup of a list row for title, subtitle, icon and value. A change to the row has to be made in both.
- Bad: the component is ahead of the specification, which has to take it up with its next version.

## More information

- [SortableList](../reference/components/SortableList.md)
- WCAG 2.2: [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements)
