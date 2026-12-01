# Accordion

Expandable sections for content not everyone needs.

**Consumer provides:** `items` (`title`, `content`), optionally `multiple` (several open at once) and `defaultOpen` (index or list).

- For help and FAQs, product details, rarely used settings. Don’t hide anything needed for the task.
- Titles are whole questions or clear keywords; you should know what is inside without expanding.
- By default one section is open and the previous one closes. With `multiple` everything you open stays open.
- Sits like a `List` as a group on `surface`; the arrow rotates when opening.
