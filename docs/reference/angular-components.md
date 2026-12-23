# Pane for Angular – component list

As of 30 Nov 2026 · based on Pane 3.17.0, `components/index.d.ts` (React). Generated automatically and completed by hand; template for the `pane` repo (architecture guideline: Angular 22, signals).

## Rules for the port

- Every component is a standalone component with the prefix `pn-` (e.g. `<pn-list-row>`), `ChangeDetectionStrategy.OnPush`, `ViewEncapsulation.None`: the look comes unchanged from `bundle.css` (classes `pn-…`), so that the React prototype and Angular look the same.
- No component brings CSS of its own: no `styles` or `styleUrl`, no static `style` attribute in the template and no static `style` on the host, because Angular writes them into the page at runtime and a Content Security Policy with `style-src 'self'` blocks that. Rules the port needs (host elements as blocks, hidden empty slots, icons inside `pn-icon`) go into the last section of `components.css` ([ADR 0013](../adr/0013-no-runtime-component-styles.md)); dynamic values use `[style.…]` bindings.
- Props become signal inputs (`input()`, `input.required()`); booleans with `booleanAttribute`, numbers with `numberAttribute`.
- A controlled value with `onChange` (value/checked/open …) becomes `model()`, so that `[(value)]` works. `defaultValue`/`defaultChecked` are dropped.
- Other `onX` callbacks become `output()`; `onClick` is dropped where the element is a native `<button>`.
- `React.ReactNode` becomes content projection: `children` → `<ng-content>`, named parts → attribute slots (`<span pnTrailing>`). Where mostly plain text is passed (title, label, hint …) there is also a string input.
- `IconName | ReactNode` becomes an `IconName` input; a custom icon comes through a slot. App-specific icons (FinTrack: target, plane, car …) are added through an injection token `PN_ICONS` instead of `Object.assign(Pane.Icon.paths, …)`.
- `className` is dropped (set the class on the host). Components that extend `…HTMLAttributes` become attribute components on the native element: `<button pnButton variant="filled">`, `<input pnTextField>` – this keeps all native attributes, forms and accessibility.
- Form fields (TextField, Select, MultiSelect, DateField, TextArea, Switch, Checkbox, RadioGroup, Segmented, Slider, Stepper, Chip) implement `ControlValueAccessor` or the Angular 22 signal-forms interface so that they work with forms.
- Imperative parts (`toast()`, open sheets/dialogs/menus) become services: `PnToast.show()`, `PnSheet.open(Component, data)`, `PnDialog.confirm({…})` (the FinTrack prototype uses `D.sheet()` and `D.confirm()` exactly like that).
- Language: Pane ≥ 3.17.0 reads `<html lang>` for number/date formats and its built-in texts (e.g. “Reset”, “Close”, “and n more”). In Angular these built-in texts come from a `PN_TEXTS` injection token with German and English defaults; apps may override them.
- Same tests as in the prototype: visual comparison per component in Storybook (see `storybook-plan.md`).

## Import paths

Every component has an entry point of its own, named after its folder in `projects/pane/src/lib/` ([ADR-0014](../adr/0014-secondary-entry-points.md)). The primary entry `@manni2805/pane` re-exports all public entry points, so both imports below work and load the same code: bundlers take only the entry points whose exports a chunk uses, also through the primary entry.

```ts
import { PnButton, PnI18n } from '@manni2805/pane';
// or
import { PnButton } from '@manni2805/pane/button';
import { PnI18n } from '@manni2805/pane/core';
```

| Entry point | Exports |
|---|---|
| `@manni2805/pane` | every public entry point below – not `internal/*` and no `ɵ` names (except `ɵPnSlidePick`, as before) |
| `@manni2805/pane/core` | `PANE_SPEC_VERSION`, `PN_ICON_PATHS`, `IconName`, `PnI18n`, `PN_TEXTS`, `PN_TEXTS_DE`, `PN_TEXTS_EN`, `PnTexts`, `PnLang`, `PnMaterial`, `PnChartFormat`, `PnChartSurface` |
| `@manni2805/pane/<component>` | the component and its types, services and tokens, e.g. `@manni2805/pane/icon` (`PnIcon`, `PN_ICONS`), `@manni2805/pane/sheet` (`PnSheet`, `PnSheetComponent`, `PnSheetOffline`, `PnSheetRef`, `PN_SHEET_DATA`), `@manni2805/pane/toast` (`PnToast`, `PnToastComponent`), `@manni2805/pane/appearance-settings` |
| `@manni2805/pane/internal/*` | building blocks the components share; **not API**, may change in any release – do not import them |

The folder name is the kebab-case name of the component: `list-row`, `multi-select`, `app-shell`, `palette-switch`. Names starting with `ɵ` are not API either.

## Order for FinTrack

By usage in the prototype (number of calls in `app.js`). Stage 1 covers all FinTrack pages.

| Stage | Components |
|---|---|
| 1 – used in FinTrack | Button (126), ListRow (72), List (60), EmptyState (49), Icon (49), Card (42), Sheet (42), Banner (28), Skeleton (21), Badge (19), TextField (18), Select (16), Switch (15), Segmented (12), FieldGroup (10), Amount (10), MultiSelect (9), Stat (8), IconButton (7), ProgressBar (7), Tooltip (6), DateField (5), Avatar (5), NavBar (4), StatGroup (4), Pagination (4), ShareBar (4), RadioGroup (3), ProgressRing (3), BarChart (3), LineChart (3), IconGroup (2), Chip (2), Stepper (2), AvatarGroup (2), Table (2), Checkbox (1), TextArea (1), Spinner (1), Dialog (1), Menu (1), Toaster (1), AppShell (1) |
| 2 – later | Glass, TabBar, SearchField, Toast, Slider, Accordion, PageDots, Rating, ActionBar, MediaTile, Sidebar, SplitView, Tabs, Breadcrumb, Sparkline, Calendar, Timeline, Carousel, Artwork |

Not in `index.d.ts` but used in FinTrack: `AppearanceSettings`, `PaletteSwitch` (Pane 3.0.0). Add their types to `index.d.ts` (Pane patch release).

## Components

### Button · used 126× in FinTrack

Selector: `button[pnButton]` · extends `React.ButtonHTMLAttributes<HTMLButtonElement>`

| Kind | Name | Type / note |
|---|---|---|
| Input | `variant` | `'filled' ∣ 'glass' ∣ 'tinted' ∣ 'plain' ∣ 'destructive'` |
| Input | `size` | `'sm' ∣ 'md' ∣ 'lg'` |
| Input | `block` | `boolean` · `input(false, { transform: booleanAttribute })`; full width, a long label wraps to at most two lines (3.22.0) |
| Input | `icon` | `IconName`; custom SVG via `<ng-content select="[pnIcon]">` |
| Input | `loading` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `trailingIcon` | `IconName`; a decorative icon after the label, e.g. `chevron-down` (3.19.0) |

### ListRow · used 72× in FinTrack

Selector: `pn-list-row`

| Kind | Name | Type / note |
|---|---|---|
| Slot | `[pnTitle]` | `<ng-content select="[pnTitle]">`; for plain text also an input `title: string` |
| Slot | `[pnSubtitle]` | `<ng-content select="[pnSubtitle]">`; for plain text also an input `subtitle: string` |
| Slot | `[pnValue]` | `<ng-content select="[pnValue]">` |
| Input | `icon` | `IconName`; custom SVG via `<ng-content select="[pnIcon]">` |
| Input | `iconColor` | `'accent' ∣ 'success' ∣ 'warning' ∣ 'danger'` |
| Slot | `[pnTrailing]` | `<ng-content select="[pnTrailing]">` |
| Input | `chevron` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `selected` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `disabled` | `boolean` · `input(false, { transform: booleanAttribute })`; faded, no click, no focus; a button row is a disabled button with `aria-disabled` (3.19.0) |
| Event | `(click)` | native click event on the host; when clickable the host gets `role="button"`, `tabindex=0` and Enter/Space |

### List · used 60× in FinTrack

Selector: `pn-list`

| Kind | Name | Type / note |
|---|---|---|
| Slot | `[pnHeader]` | `<ng-content select="[pnHeader]">`; for plain text also an input `header: string` |
| Slot | `[pnFooter]` | `<ng-content select="[pnFooter]">`; for plain text also an input `footer: string` |
| Content | `<ng-content>` | main content |

### EmptyState · used 49× in FinTrack

Selector: `pn-empty-state`

| Kind | Name | Type / note |
|---|---|---|
| Input | `icon` | `IconName`; custom SVG via `<ng-content select="[pnIcon]">` |
| Slot | `[pnTitle]` | `<ng-content select="[pnTitle]">`; for plain text also an input `title: string` |
| Content | `<ng-content>` | main content |
| Slot | `[pnAction]` | `<ng-content select="[pnAction]">` |

### Icon · used 49× in FinTrack

Selector: `pn-icon`

| Kind | Name | Type / note |
|---|---|---|
| Input | `name` (required) | `IconName` |
| Input | `size` | `number` · `numberAttribute` |
| Input | `strokeWidth` | `number` · `numberAttribute` |
| Input | `label` | `string` |

### Card · used 42× in FinTrack

Selector: `pn-card` · extends `React.HTMLAttributes<HTMLDivElement>`


### Sheet · used 42× in FinTrack

Selector: `pn-sheet`

| Kind | Name | Type / note |
|---|---|---|
| Slot | `[pnTitle]` | `<ng-content select="[pnTitle]">`; for plain text also an input `title: string` |
| Output | `closed` | `output<…>()`; React `onClose: () => void` |
| Input | `open` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `autoFocus` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Content | `<ng-content>` | main content |
| Slot | `[pnActions]` | `<ng-content select="[pnActions]">`; a presented sheet keeps the focused control above these buttons, also above a `pn-sheet-actions` element in the content (3.22.0) |
| Component | `PnSheetOffline` | `p[pnSheetOffline]`, `div[pnSheetOffline]`: the offline line (3.18.0), first in `[pnActions]` or in a `pn-sheet-actions` element |

### Banner · used 28× in FinTrack

Selector: `pn-banner`

| Kind | Name | Type / note |
|---|---|---|
| Input | `tone` | `'info' ∣ 'success' ∣ 'warning' ∣ 'danger'` |
| Slot | `[pnTitle]` | `<ng-content select="[pnTitle]">`; for plain text also an input `title: string` |
| Content | `<ng-content>` | main content |
| Input | `action` | `{ label: string; onClick: () => void }` |
| Output | `closed` | `output<…>()`; React `onClose: () => void` |

### Skeleton · used 21× in FinTrack

Selector: `pn-skeleton`

| Kind | Name | Type / note |
|---|---|---|
| Input | `variant` | `'text' ∣ 'block' ∣ 'circle'` |
| Input | `width` | `number ∣ string` |
| Input | `height` | `number ∣ string` |

### Badge · used 19× in FinTrack

Selector: `pn-badge`

| Kind | Name | Type / note |
|---|---|---|
| Input | `tone` | `'neutral' ∣ 'accent' ∣ 'success' ∣ 'warning' ∣ 'danger'` |
| Content | `<ng-content>` | main content |

### TextField · used 18× in FinTrack

Selector: `pn-text-field (wraps <input>)` · extends `React.InputHTMLAttributes<HTMLInputElement>`

| Kind | Name | Type / note |
|---|---|---|
| Input | `label` | `string` |
| Input | `hint` | `string` |
| Input | `error` | `string` |
| Input | `icon` | `IconName`; custom SVG via `<ng-content select="[pnIcon]">` |
| Input | `prefix` | `string`; short text before the value, e.g. `€` (3.18.0) |
| Input | `suffix` | `string`; short text after the value, e.g. `€` (3.18.0) |
| Input | `describedBy` | `string`; ids of further describing elements, separated by spaces, appended to `aria-describedby` (3.19.0) |

### Select · used 16× in FinTrack

Selector: `pn-select` · extends `Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'>`

| Kind | Name | Type / note |
|---|---|---|
| Model | `value` | `model<string>()`; bound to forms via `ControlValueAccessor` |
| Input | `label` | `string` |
| Input | `options` (required) | `PnSelectOption[]` |
| Input | `placeholder` | `string` |
| Input | `hint` | `string` |
| Input | `error` | `string` |
| Input | `icon` | `IconName`; custom SVG via `<ng-content select="[pnIcon]">` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |

### Switch · used 15× in FinTrack

Selector: `pn-switch`

| Kind | Name | Type / note |
|---|---|---|
| Model | `checked` | `boolean` · `model<boolean>()` |
| — | `defaultChecked` | dropped: set the initial value via `model()` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |
| Input | `label` (required) | `string` |
| Input | `disabled` | `boolean` · `input(false, { transform: booleanAttribute })` |

### Segmented · used 12× in FinTrack

Selector: `pn-segmented`

| Kind | Name | Type / note |
|---|---|---|
| Input | `options` (required) | `PnSegmentedOption[]`: `{ value: string; label: string; lang?: string }` (`lang` since 3.18.0) |
| Model | `value` | `string` · `model<string>()` |
| — | `defaultValue` | dropped: set the initial value via `model()` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |
| Input | `label` | `string` |

### FieldGroup · used 10× in FinTrack

Selector: `pn-field-group`

| Kind | Name | Type / note |
|---|---|---|
| Slot | `[pnLabel]` | `<ng-content select="[pnLabel]">`; for plain text also an input `label: string` |
| Slot | `[pnHint]` | `<ng-content select="[pnHint]">`; for plain text also an input `hint: string` |
| Slot | `[pnError]` | `<ng-content select="[pnError]">`; for plain text also an input `error: string` |
| Input | `id` | `string` |
| Content | `<ng-content>` | main content |

### Amount · used 10× in FinTrack

Selector: `pn-amount`

| Kind | Name | Type / note |
|---|---|---|
| Content | `<ng-content>` | main content |
| Input | `value` | `string ∣ number` |
| Input | `size` | `"lg"` |
| Input | `decimal` | `"," ∣ "."` |

### MultiSelect · used 9× in FinTrack

Selector: `pn-multi-select`

| Kind | Name | Type / note |
|---|---|---|
| Input | `label` | `string` |
| Input | `options` (required) | `PnSelectOption[]` |
| Model | `value` | `string[]` · `model<string[]>()` |
| — | `defaultValue` | dropped: set the initial value via `model()` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |
| Input | `placeholder` | `string` |
| Input | `summary` | `(selected: PnSelectOption[]) => string` |
| Input | `resetLabel` | `string` |
| Input | `hint` | `string` |
| Input | `error` | `string` |
| Input | `icon` | `IconName`; custom SVG via `<ng-content select="[pnIcon]">` |
| Input | `disabled` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `id` | `string` |

### Stat · used 8× in FinTrack

Selector: `pn-stat`

| Kind | Name | Type / note |
|---|---|---|
| Slot | `[pnLabel]` | `<ng-content select="[pnLabel]">`; for plain text also an input `label: string` |
| Slot | `[pnValue]` | `<ng-content select="[pnValue]">` |
| Slot | `[pnDelta]` | `<ng-content select="[pnDelta]">` |
| Input | `deltaTone` | `'neutral' ∣ 'success' ∣ 'warning' ∣ 'danger'` |
| Slot | `[pnHint]` | `<ng-content select="[pnHint]">`; for plain text also an input `hint: string` |

### IconButton · used 7× in FinTrack

Selector: `button[pnIconButton]` · extends `React.ButtonHTMLAttributes<HTMLButtonElement>`

| Kind | Name | Type / note |
|---|---|---|
| Input | `icon` | `IconName`; custom SVG via `<ng-content select="[pnIcon]">` |
| Input | `label` (required) | `string` |
| Input | `variant` | `'glass' ∣ 'accent' ∣ 'plain'` |
| Input | `material` | `Material` |
| Input | `size` | `'sm' ∣ 'md'` |
| Input | `badge` | `number ∣ string` |
| Input | `badgeLabel` | `string` |

### ProgressBar · used 7× in FinTrack

Selector: `pn-progress-bar`

| Kind | Name | Type / note |
|---|---|---|
| Input | `value` | `number` · `numberAttribute` |
| Input | `max` | `number` · `numberAttribute` |
| Input | `label` (required) | `string` |

### Tooltip · used 6× in FinTrack

Selector: `pn-tooltip`

| Kind | Name | Type / note |
|---|---|---|
| Input | `label` (required) | `string` |
| Input | `side` | `'top' ∣ 'bottom' ∣ 'start' ∣ 'end'` |
| Content | `<ng-content>` | main content |

### DateField · used 5× in FinTrack

Selector: `pn-date-field (wraps <input>)` · extends `React.InputHTMLAttributes<HTMLInputElement>`

| Kind | Name | Type / note |
|---|---|---|
| Input | `mode` | `'date' ∣ 'time' ∣ 'datetime'` |
| Input | `label` | `string` |
| Input | `hint` | `string` |
| Input | `error` | `string` |
| Input | `icon` | `IconName`; custom SVG via `<ng-content select="[pnIcon]">` |

### Avatar · used 5× in FinTrack

Selector: `pn-avatar`

| Kind | Name | Type / note |
|---|---|---|
| Input | `name` | `string` |
| Input | `src` | `string` |
| Input | `initials` | `string` |
| Input | `size` | `'sm' ∣ 'md' ∣ 'lg'` |
| Input | `shape` | `'circle' ∣ 'square'`, default `'circle'`; `square` for logos (3.19.0) |

### NavBar · used 4× in FinTrack

Selector: `pn-nav-bar`

| Kind | Name | Type / note |
|---|---|---|
| Slot | `[pnTitle]` | `<ng-content select="[pnTitle]">`; for plain text also an input `title: string` |
| Input | `heading` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Slot | `[pnSubtitle]` | `<ng-content select="[pnSubtitle]">`; for plain text also an input `subtitle: string` |
| Input | `mode` | `'large' ∣ 'inline'` |
| Input | `floating` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `material` | `Material` |
| Slot | `[pnLeading]` | `<ng-content select="[pnLeading]">` |
| Slot | `[pnTrailing]` | `<ng-content select="[pnTrailing]">` |
| Content | `<ng-content>` | main content |

### StatGroup · used 4× in FinTrack

Selector: `pn-stat-group`

| Kind | Name | Type / note |
|---|---|---|
| Input | `min` | `number` · `numberAttribute` |
| Content | `<ng-content>` | main content |

### Pagination · used 4× in FinTrack

Selector: `pn-pagination`

| Kind | Name | Type / note |
|---|---|---|
| Model | `page` (required) | `number` · `model<number>()` |
| Input | `count` (required) | `number` · `numberAttribute` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |
| Input | `siblings` | `number` · `numberAttribute` |
| Input | `label` | `string` |

### ShareBar · used 4× in FinTrack

Selector: `pn-share-bar`

| Kind | Name | Type / note |
|---|---|---|
| Input | `parts` (required) | `PnShareBarPart[]` |
| Input | `label` (required) | `string` |
| Input | `format` | `(value: number) => string` |
| Input | `surface` | `'surface' ∣ 'bg'` |

### RadioGroup · used 3× in FinTrack

Selector: `pn-radio-group`

| Kind | Name | Type / note |
|---|---|---|
| Input | `options` (required) | `{ value: string; label: React.ReactNode; disabled?: boolean }[]` |
| Model | `value` | `string` · `model<string>()` |
| — | `defaultValue` | dropped: set the initial value via `model()` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |
| Input | `label` (required) | `string` |
| Input | `name` | `string` |
| Input | `disabled` | `boolean` · `input(false, { transform: booleanAttribute })` |

### ProgressRing · used 3× in FinTrack

Selector: `pn-progress-ring`

| Kind | Name | Type / note |
|---|---|---|
| Input | `value` (required) | `number` · `numberAttribute` |
| Input | `max` | `number` · `numberAttribute` |
| Input | `size` | `number` · `numberAttribute` |
| Input | `strokeWidth` | `number` · `numberAttribute` |
| Input | `shape` | `'full' ∣ 'half'` |
| Input | `label` (required) | `string` |
| Content | `<ng-content>` | main content |

### BarChart · used 3× in FinTrack

Selector: `pn-bar-chart`

| Kind | Name | Type / note |
|---|---|---|
| Input | `categories` (required) | `string[]` |
| Input | `series` (required) | `PnBarChartSeries[]` |
| Input | `label` (required) | `string` |
| Input | `format` | `(value: number) => string` |
| Input | `height` | `number` · `numberAttribute` |
| Input | `horizontal` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `highlight` | `number` · `numberAttribute` |
| Input | `surface` | `'surface' ∣ 'bg'` |

### LineChart · used 3× in FinTrack

Selector: `pn-line-chart`

| Kind | Name | Type / note |
|---|---|---|
| Input | `categories` (required) | `string[]` |
| Input | `series` (required) | `PnLineChartSeries[]` |
| Input | `label` (required) | `string` |
| Input | `format` | `(value: number) => string` |
| Input | `height` | `number` · `numberAttribute` |
| Input | `area` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `surface` | `'surface' ∣ 'bg'` |

### IconGroup · used 2× in FinTrack

Selector: `pn-icon-group`

| Kind | Name | Type / note |
|---|---|---|
| Input | `label` (required) | `string` |
| Input | `material` | `Material` |
| Content | `<ng-content>` | main content |

### Chip · used 2× in FinTrack

Selector: `pn-chip`

| Kind | Name | Type / note |
|---|---|---|
| Content | `<ng-content>` | main content |
| Input | `icon` | `IconName`; custom SVG via `<ng-content select="[pnIcon]">` |
| Model | `selected` | `boolean` · `model<boolean>()` |
| — | `defaultSelected` | dropped: set the initial value via `model()` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |

### Stepper · used 2× in FinTrack

Selector: `pn-stepper`

| Kind | Name | Type / note |
|---|---|---|
| Model | `value` | `number` · `model<number>()` |
| — | `defaultValue` | dropped: set the initial value via `model()` |
| Input | `min` | `number` · `numberAttribute` |
| Input | `max` | `number` · `numberAttribute` |
| Input | `step` | `number` · `numberAttribute` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |
| Input | `label` (required) | `string` |
| Input | `format` | `(value: number) => React.ReactNode` |
| Input | `decrementLabel` | `string` |
| Input | `incrementLabel` | `string` |
| Input | `disabled` | `boolean` · `input(false, { transform: booleanAttribute })` |

### AvatarGroup · used 2× in FinTrack

Selector: `pn-avatar-group`

| Kind | Name | Type / note |
|---|---|---|
| Content | `<ng-content>` | main content |
| Input | `max` | `number` · `numberAttribute` |
| Input | `size` | `'sm' ∣ 'md' ∣ 'lg'` |
| Input | `label` | `string` |

### Table · used 2× in FinTrack

Selector: `pn-table`

| Kind | Name | Type / note |
|---|---|---|
| Input | `columns` (required) | `PnTableColumn[]` |
| Input | `rows` (required) | `any[]` |
| Input | `rowKey` | `string ∣ ((row: any) => string ∣ number)` |
| Input | `sort` | `PnTableSort` |
| Output | `sortChange` | `output<…>()`; React `onSort: (sort: PnTableSort) => void` |
| Output | `rowClick` | `output<…>()`; React `onRowClick: (row: any) => void` |
| Input | `label` (required) | `string` |
| Slot | `[pnEmpty]` | `<ng-content select="[pnEmpty]">` |

### Checkbox · used 1× in FinTrack

Selector: `pn-checkbox`

| Kind | Name | Type / note |
|---|---|---|
| Model | `checked` | `boolean` · `model<boolean>()` |
| — | `defaultChecked` | dropped: set the initial value via `model()` |
| Input | `indeterminate` | `boolean` · `input(false, { transform: booleanAttribute })` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |
| Content | `<ng-content>` | main content |
| Input | `label` | `string` |
| Input | `name` | `string` |
| Model | `value` | `string` · `model<string>()` |
| Input | `disabled` | `boolean` · `input(false, { transform: booleanAttribute })` |

### TextArea · used 1× in FinTrack

Selector: `pn-text-area (wraps <textarea>)` · extends `React.TextareaHTMLAttributes<HTMLTextAreaElement>`

| Kind | Name | Type / note |
|---|---|---|
| Input | `label` | `string` |
| Input | `hint` | `string` |
| Input | `error` | `string` |

### Spinner · used 1× in FinTrack

Selector: `pn-spinner`

| Kind | Name | Type / note |
|---|---|---|
| Input | `size` | `number` · `numberAttribute` |
| Input | `label` | `string` |

### Dialog · used 1× in FinTrack

Selector: `pn-dialog`

| Kind | Name | Type / note |
|---|---|---|
| Slot | `[pnTitle]` | `<ng-content select="[pnTitle]">`; for plain text also an input `title: string` |
| Content | `<ng-content>` | main content |
| Input | `actions` (required) | `PnDialogAction[]` |
| Output | `closed` | `output<…>()`; React `onClose: () => void` |
| Input | `open` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `autoFocus` | `boolean` · `input(false, { transform: booleanAttribute })` |

### Menu · used 1× in FinTrack

Selector: `pn-menu`

| Kind | Name | Type / note |
|---|---|---|
| Input | `items` (required) | `PnMenuItem[]` |
| Input | `label` (required) | `string` |
| Output | `closed` | `output<…>()`; React `onClose: () => void` |
| Input | `open` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `anchor` | `Element ∣ React.RefObject<Element> ∣ { x: number; y: number }` |
| Input | `align` | `'start' ∣ 'end'` |
| Note | `anchor` | in Angular `HTMLElement` or `ElementRef`; better as a directive on the trigger: `[pnMenuTrigger]="menu"` |

### Toaster · used 1× in FinTrack

Selector: `pn-toaster`

| Kind | Name | Type / note |
|---|---|---|
| Input | `bottom` | `number ∣ string` |

### AppShell · used 1× in FinTrack

Selector: `pn-app-shell`

| Kind | Name | Type / note |
|---|---|---|
| Input | `items` | `PnNavItem[]` |
| Input | `sections` | `PnNavSection[]` |
| Model | `value` | `string` · `model<string>()` |
| — | `defaultValue` | dropped: set the initial value via `model()` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |
| Slot | `[pnHeader]` | `<ng-content select="[pnHeader]">`; for plain text also an input `header: string` |
| Slot | `[pnFooter]` | `<ng-content select="[pnFooter]">`; for plain text also an input `footer: string` |
| Input | `collapsed` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `material` | `Material` |
| Input | `bleed` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `label` | `string` |
| Content | `<ng-content>` | main content |

### SectionHeader · new in 3.19.0

Selector: `pn-section-header` · not in `index.d.ts`; the API follows `components/SectionHeader.md`

| Kind | Name | Type / note |
|---|---|---|
| Input | `title` (required) | `string` |
| Input | `level` | `number` · `input(2, { transform: numberAttribute })`; clamped to 2–6 (`PnSectionLevel`) |
| Input | `showAll` | `string`; what “Show all” shows – shows the built-in button with the label “Show all {what}” |
| Output | `showAllClick` | `output<void>()`; React `onShowAll: () => void` |
| Slot | `[pnAction]` | `<ng-content select="[pnAction]">`; one action of its own, e.g. `<button pnButton pnAction variant="tinted" size="sm">` |

### SortableList · addition of the package

Selector: `pn-sortable-list` with `pn-sortable-row` · not in the specification 3.22.0; the API follows `components/SortableList.md`

| Kind | Name | Type / note |
|---|---|---|
| Input | `header`, `footer` | `string`; rich content via `[pnHeader]` and `[pnFooter]` |
| Input | `disabled` | `boolean` · `input(false, { transform: booleanAttribute })`; the order cannot be changed, the rows stay readable |
| Output | `moved` | `output<PnSortMove>()`; `{ from, to }`, indexes of the rendered order: take the row out at `from`, put it in at `to` |

`pn-sortable-row`:

| Kind | Name | Type / note |
|---|---|---|
| Input | `title` (required) | `string`; also names the handle and is read out after a move |
| Input | `subtitle` | `string` |
| Input | `icon` | `IconName`; custom SVG via `<ng-content select="[pnIcon]">` |
| Slot | `[pnValue]` | `<ng-content select="[pnValue]">` |

### CodeField · new in 3.22.0

Selector: `pn-code-field` (wraps a `pn-text-field`) · not in `index.d.ts`; the API follows `components/CodeField.md`

| Kind | Name | Type / note |
|---|---|---|
| Model | `value` | `string` · `model('')`; only digits from the user, at most `length`: a digit too many is refused, a pasted complete code replaces everything; leading zeros stay; bound to forms via `ControlValueAccessor` |
| Input | `label` (required) | `string` |
| Input | `length` | `number` · default 6; number of digits of a complete code |
| Input | `hint` | `string` |
| Input | `error` | `string`; announced when it appears while the field has the focus |
| Input | `disabled`, `required` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `id`, `name`, `aria-label`, `enterkeyhint` | as on the native input |
| Input | `autocomplete` | `string`; `one-time-code` unless set |
| Output | `completed` | `output<string>()`; React `onCompleted: (code: string) => void`; the code when the user enters its last digit |
| Method | `focus()` | moves the focus to the native input |

### Glass

Selector: `pn-glass` · extends `React.HTMLAttributes<HTMLElement>`

| Kind | Name | Type / note |
|---|---|---|
| Input | `as` | `keyof JSX.IntrinsicElements` |
| Input | `material` | `Material` |
| Input | `radius` | `'xs' ∣ 'sm' ∣ 'md' ∣ 'lg' ∣ 'xl' ∣ 'pill'` |
| Input | `floating` | `boolean` · `input(false, { transform: booleanAttribute })` |

### TabBar

Selector: `pn-tab-bar`

| Kind | Name | Type / note |
|---|---|---|
| Input | `items` (required) | `PnTabItem[]` |
| Model | `value` | `string` · `model<string>()` |
| — | `defaultValue` | dropped: set the initial value via `model()` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |
| Input | `material` | `Material` |
| Input | `label` | `string` |

### SearchField

Selector: `pn-search-field (wraps <input>)` · extends `React.InputHTMLAttributes<HTMLInputElement>`

| Kind | Name | Type / note |
|---|---|---|
| Input | `glass` | `boolean` · `input(false, { transform: booleanAttribute })` |

### Toast

Selector: `pn-toast`

| Kind | Name | Type / note |
|---|---|---|
| Input | `tone` | `'neutral' ∣ 'info' ∣ 'success' ∣ 'warning' ∣ 'danger'` |
| Content | `<ng-content>` | main content |
| Input | `action` | `{ label: string; onClick: () => void }` |

### Slider

Selector: `pn-slider`

| Kind | Name | Type / note |
|---|---|---|
| Model | `value` | `number` · `model<number>()` |
| — | `defaultValue` | dropped: set the initial value via `model()` |
| Input | `min` | `number` · `numberAttribute` |
| Input | `max` | `number` · `numberAttribute` |
| Input | `step` | `number` · `numberAttribute` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |
| Input | `label` (required) | `string` |
| Input | `valueText` | `string` |
| Input | `disabled` | `boolean` · `input(false, { transform: booleanAttribute })` |

### Accordion

Selector: `pn-accordion`

| Kind | Name | Type / note |
|---|---|---|
| Input | `items` (required) | `PnAccordionItem[]` |
| Input | `multiple` | `boolean` · `input(false, { transform: booleanAttribute })` |
| — | `defaultOpen` | dropped: set the initial value via `model()` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |

### PageDots

Selector: `pn-page-dots`

| Kind | Name | Type / note |
|---|---|---|
| Input | `count` (required) | `number` · `numberAttribute` |
| Input | `current` (required) | `number` · `numberAttribute` |
| Input | `glass` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `label` | `string` |

### Rating

Selector: `pn-rating`

| Kind | Name | Type / note |
|---|---|---|
| Model | `value` | `number` · `model<number>()` |
| — | `defaultValue` | dropped: set the initial value via `model()` |
| Input | `max` | `number` · `numberAttribute` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |
| Input | `showValue` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `count` | `number` · `numberAttribute` |
| Input | `label` | `string` |
| Input | `name` | `string` |

### ActionBar

Selector: `pn-action-bar`

| Kind | Name | Type / note |
|---|---|---|
| Slot | `[pnTitle]` | `<ng-content select="[pnTitle]">`; for plain text also an input `title: string` |
| Slot | `[pnSubtitle]` | `<ng-content select="[pnSubtitle]">`; for plain text also an input `subtitle: string` |
| Input | `material` | `Material` |
| Content | `<ng-content>` | main content |

### MediaTile

Selector: `pn-media-tile`

| Kind | Name | Type / note |
|---|---|---|
| Input | `src` | `string` |
| Input | `alt` | `string` |
| Slot | `[pnMedia]` | `<ng-content select="[pnMedia]">` |
| Input | `ratio` | `string` |
| Slot | `[pnTitle]` | `<ng-content select="[pnTitle]">`; for plain text also an input `title: string` |
| Slot | `[pnSubtitle]` | `<ng-content select="[pnSubtitle]">`; for plain text also an input `subtitle: string` |
| Slot | `[pnTopStart]` | `<ng-content select="[pnTopStart]">` |
| Slot | `[pnTopEnd]` | `<ng-content select="[pnTopEnd]">` |
| Slot | `[pnBottomStart]` | `<ng-content select="[pnBottomStart]">` |
| Slot | `[pnBottomEnd]` | `<ng-content select="[pnBottomEnd]">` |

### Sidebar

Selector: `pn-sidebar`

| Kind | Name | Type / note |
|---|---|---|
| Input | `items` | `PnNavItem[]` |
| Input | `sections` | `PnNavSection[]` |
| Model | `value` | `string` · `model<string>()` |
| — | `defaultValue` | dropped: set the initial value via `model()` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |
| Slot | `[pnHeader]` | `<ng-content select="[pnHeader]">`; for plain text also an input `header: string` |
| Slot | `[pnFooter]` | `<ng-content select="[pnFooter]">`; for plain text also an input `footer: string` |
| Input | `collapsed` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `material` | `Material` |
| Input | `label` | `string` |

### SplitView

Selector: `pn-split-view`

| Kind | Name | Type / note |
|---|---|---|
| Slot | `[pnList]` | `<ng-content select="[pnList]">` |
| Slot | `[pnDetail]` | `<ng-content select="[pnDetail]">` |
| Input | `show` | `'list' ∣ 'detail'` |

### Tabs

Selector: `pn-tabs`

| Kind | Name | Type / note |
|---|---|---|
| Input | `items` (required) | `PnTabsItem[]` |
| Model | `value` | `string` · `model<string>()` |
| — | `defaultValue` | dropped: set the initial value via `model()` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |
| Input | `label` (required) | `string` |

### Breadcrumb

Selector: `pn-breadcrumb`

| Kind | Name | Type / note |
|---|---|---|
| Input | `items` (required) | `PnBreadcrumbItem[]` |
| Input | `label` | `string` |

### Sparkline

Selector: `pn-sparkline`

| Kind | Name | Type / note |
|---|---|---|
| Input | `data` (required) | `number[]` |
| Input | `label` (required) | `string` |
| Input | `width` | `number` · `numberAttribute` |
| Input | `height` | `number` · `numberAttribute` |
| Input | `area` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `muted` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `surface` | `'surface' ∣ 'bg'` |

### Timeline

Selector: `pn-timeline`

| Kind | Name | Type / note |
|---|---|---|
| Input | `items` (required) | `PnTimelineItem[]` |
| Input | `label` | `string` |

### Carousel

Selector: `pn-carousel`

| Kind | Name | Type / note |
|---|---|---|
| Content | `<ng-content>` | main content |
| Input | `label` (required) | `string` |
| Model | `index` | `number` · `model<number>()` |
| — | `defaultIndex` | dropped: set the initial value via `model()` |
| — | `onChange` | via the value’s `model()` (`valueChange` / `checkedChange`) |
| Input | `peek` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `dots` | `boolean` · `input(false, { transform: booleanAttribute })` |

### Artwork

Selector: `pn-artwork`

| Kind | Name | Type / note |
|---|---|---|
| Input | `variant` | `PnArtworkVariant` |
| Input | `seed` | `string ∣ number` |
| Input | `flip` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `ratio` | `string` |
| Input | `fill` | `boolean` · `input(false, { transform: booleanAttribute })` |
| Input | `label` | `string` |

### Calendar

Selector: `pn-calendar` · not used in FinTrack. `CalendarProps` is a union of `mode="single"` (value `string | null`) and `mode="range"` (value `PnCalendarRange`); in Angular one input `mode` and one `model<string | PnCalendarRange | null>()` with a runtime type check.

### Not in index.d.ts

`AppearanceSettings` (accent and soft chart colours) and `PaletteSwitch` are used in FinTrack (S16) but have no types. The API of the port follows their component pages:

- **`pn-appearance-settings`:** models `accent` (`PnAccent`) and `palette` (`PnPalette`); inputs `defaultAccent`, `defaultPalette`, `accentKey`, `paletteKey`, `accents`, `header`, `title`, `apply` (default `true`); slot `[pnHeader]`.
- **`pn-palette-switch`:** model `value` (`PnPalette`); inputs `defaultValue`, `storageKey`, `header`, `title`, `apply` (default `true`); slot `[pnHeader]`.

## Helper types

Taken over as TypeScript interfaces with the prefix `Pn` (since 3.17.4, so that they do not collide with types of an app; `IconName` keeps its name) (without `React.ReactNode`, use `string` or `TemplateRef` instead): `IconName`, `PnMaterial`, `PnTabItem`, `PnNavItem`, `PnNavSection`, `PnMenuItem`, `PnDialogAction`, `PnSelectOption`, `PnTableColumn`, `PnTableSort`, `PnAccordionItem`, `PnTabsItem`, `PnBreadcrumbItem`, `PnShareBarPart`, `PnBarChartSeries`, `PnLineChartSeries`, `PnTimelineItem`, `PnCalendarRange`.

`PnTableColumn.render` and `format` functions stay functions; where React returns an element, Angular takes a `TemplateRef` with the context `{ $implicit: row }`.


## Decisions while porting (3.17.4)

Where the tables above and the port differ, this list is right. The generated tables give every boolean the default `false`, which is wrong for some.

- **Defaults:** `heading` (NavBar), `autoFocus` (Sheet, Dialog) and `dots` (Carousel) are on by default. `collapsed` (Sidebar) and `flip` (Artwork) have three states; without a value the layout or the seed decides.
- **Class names:** `PnSheet`, `PnDialog` and `PnToast` are the services. The components are `PnSheetComponent`, `PnDialogComponent` and `PnToastComponent`.
- **Glass:** no `as` input, an Angular component cannot change its own tag. Use `pnGlass` on the native element: `<nav pnGlass>`.
- **ListRow:** a clickable row is a native `<button>` inside the list item, not a button role on the host. It becomes clickable through a `(click)` listener in the template or `chevron`; a listener added by a directive such as `routerLink` is not detected.
- **Banner:** `secondaryAction` as in `Banner.md`; it needs `action`. The close button appears when the app binds `(closed)`.
- **Rating:** becomes an input as soon as the app listens to the value or binds a form control. Rating is a form control, too.
- **Table:** rows are clickable while `(rowClick)` has a listener. Call `stopPropagation()` in controls inside a clickable row.
- **Accordion:** the open entries are the model `open` (`number[]`). **Calendar:** `month` is a model.
- **TabBar, Sidebar:** choosing the current entry again emits nothing, because `model()` ignores equal values.
- **Amount, Stat:** plain text in `pnValue` is set through `PnAmount`; elements with a meaning or a directive are projected unchanged.
- **Select:** without a placeholder and without a matching value nothing is selected.
- **Text fields:** native `focus` and `blur` do not bubble to the host; use `focusin` and `focusout`. In a grid use `minmax(0, 1fr)` tracks, or long options widen the column.
- **AppearanceSettings, PaletteSwitch:** the defaults stay as inputs, because the start value comes from attribute, storage, default in this order. `header` has no default. Use a storage key together with a default other than petrol or standard, otherwise the choice is lost on the next start.
- **MultiSelect:** the panel is a named group of checkboxes, not a listbox. `value` is always an array. Escape closes only the panel, not a surrounding Sheet or Dialog.
- **AppShell:** `collapsed` has three states as in Sidebar. An entry with `href` is a button in the TabBar: it changes the value, the app navigates.
