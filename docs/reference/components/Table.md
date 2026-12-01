# Table

Data table for desktop: many entries of the same kind that are compared column by column.

**Consumer provides:** `columns` (`key`, `label`, optionally `align`, `width`, `sortable`, `render`), `rows` and `label` for screen readers; optionally `rowKey`, `sort`/`onSort`, `onRowClick`, `empty`.

- Only from `breakpoint-md`. Below that show the same data as a `List` with `ListRow` – title, subtitle and `value` instead of columns.
- Numbers and amounts right-aligned with `align: 'end'` and in the format of the language (“€1,284.50” / “1.284,50 €”); text stays left-aligned. Status as a `Badge`, never colour alone.
- At most about 7 columns. What nobody compares belongs in the detail view behind the row (`onRowClick`).
- Sorting is controlled: `onSort` reports column and direction, you sort `rows` yourself and pass back `sort`. The sorted column shows an arrow.
- Sits like a `List` on `surface` with `radius-md`; rows are separated only by `separator`. No zebra stripes, no vertical lines. If not everything fits on one page, `Pagination` goes below.
