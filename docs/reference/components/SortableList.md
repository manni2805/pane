# SortableList

A `List` whose rows people put in another order, e.g. the sections of a page.

> Not part of the Pane specification 3.22.0: this component was added in the Angular package ([ADR-0015](../../adr/0015-sortable-list-as-its-own-component.md)). It uses only existing tokens.

**Consumer provides:** `SortableRow` children with `title`, optionally `subtitle`, `icon` and a value; `(moved)`, which changes the order; optionally `header`, `footer` and `disabled`.

```html
<pn-sortable-list header="Sections" (moved)="move($event)">
  @for (section of sections(); track section.id) {
    <pn-sortable-row [title]="section.name" />
  }
</pn-sortable-list>
```

```ts
move({ from, to }: PnSortMove): void {
  this.sections.update((sections) => {
    const next = [...sections];
    next.splice(to, 0, ...next.splice(from, 1));
    return next;
  });
}
```

- The app owns the order. Render the new one straight away and save it afterwards; if you wait for the server, the row springs back first and nothing is announced.
- Track the rows by identity, not by `$index`. Otherwise focus, motion and announcement stay with the wrong row.
- Every row ends with the handle, a button of `size-touch` named after the row (“Move Goals”). Dragging starts only there; a touch on the rest of the row scrolls.
- Dragging: the row follows the finger, the others make room with the spring. At the edge of a scrolling container, such as a sheet, the content scrolls on. Escape puts the row back and leaves the sheet open. The drag also ends without a move when the browser takes the pointer away, when the app changes the order meanwhile or when the list becomes disabled.
- Keyboard on the handle: arrow up and down move the row by one, Home and End to the ends; the focus stays on the handle.
- A tap on the handle, Enter or Space opens a `Menu` with the same moves, for everyone who cannot drag.
- Every move is read out: “Goals, position 2 of 5”.
- `disabled`, e.g. offline: the handles fade and are disabled buttons, the rows stay readable. Give the reason nearby.
- A single row has no handle, because there is nothing to reorder.
- Rows are not clickable and have no controls of their own. A list that navigates is a `List`.
- With reduced motion the row still follows the finger, but nothing slides.
- For short lists of up to about ten rows.
