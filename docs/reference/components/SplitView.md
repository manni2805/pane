# SplitView

List and detail side by side on wide screens, one after the other on the phone.

**Consumer provides:** `list` (usually a `List` with `ListRow`s), `detail` (the content for the chosen entry) and `show` (`list` · `detail`): which of the two is visible below 840px.

- From `breakpoint-lg` (840px): list on the left (320–400px), detail on the right, `space-6` between. Below that one at a time – a tap on the row sets `show="detail"`, “Back” in the `NavBar` sets `show="list"`.
- The chosen entry is marked in the list (`ListRow selected`) so that on desktop it is clear what the detail belongs to.
- If nothing is chosen, an `EmptyState` sits on the right (“Choose an appointment”) – never an empty area.
- For inbox, contacts, settings, orders. Independent content side by side is a grid, not a SplitView.
