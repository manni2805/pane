Calm glass for mobile apps. Pane takes the idea of Liquid Glass – floating, translucent control layers above the content – and turns it down: little transparency, clear edges, one accent colour at a time. It is neutral enough for finance, health, productivity, social or commerce apps. The design is fixed: every app uses the same colours, the same typeface and the same shapes.

## The principle: two layers

1. **Content** – lists, cards, text, media. Opaque, on `bg` and `surface`. This is where people read.
2. **Controls** – NavBar, TabBar, toolbars, sheets, floating buttons. Made of glass (`Glass`), floating above the content; content scrolls underneath.

Rules that follow from this:

- Glass only for the control layer. Never put cards, lists or body text on glass (exception: `glass-thick` in sheets and menus).
- Never glass on glass. Controls *inside* a glass bar are `plain` or `material="thin"`.
- At most one primary action in `accent` per screen (`Button variant="filled"` or `IconButton variant="accent"`).
- Where actions go (3.15.0): creating something new for the page via “+” in the header; adding something to a section as `tinted` `sm` in the section header (“Add savings rate”); edit, delete and rare actions in the `Menu` behind “More actions” (`more`). Edit is never a separate pencil inside a card.

## Tone and copy

- Short, friendly and matter-of-fact. No exclamation marks, no emoji in the UI. German uses the informal “du”; English is plain and direct (“You are offline.”).
- Buttons: verb first, sentence case – “Book appointment”, “Send invitation” (“Termin buchen”, “Einladung senden”), not “OK” or “Submit”.
- Error messages say what to do: “At least 8 characters.” instead of “Invalid input”.
- Tab labels are one word (“Home”, “Discover”, “Profile”). List headers short, sentence case (“Account”, not “ACCOUNT”).
- Numbers in the format of the language: German “1.284,50 €”, “4,2 km”, “10. November”, “62 %”; English “€1,284.50”, “4.2 km”, “10 November”, “62%” (British format; the euro stays the euro).

### Language (since 3.17.0)

- Pane knows German and English. The app sets `<html lang="de">` or `lang="en"` **before** `bundle.js` loads; Pane reads the language once on load. A language switch reloads the app. (The Angular package reacts to `PnI18n.setLang()` without a reload.)
- Pane’s own texts (Back, Close, Loading, page numbers, weekdays, calendar, rating, colour choice …) follow the language. Numbers and dates in charts and in the calendar use `de-DE` or `en-GB`.
- `Amount` picks the decimal separator by language.
- The app translates its own texts itself. On first launch the device language applies; it can be switched in the settings and before sign-in. The switch shows each language in its own spelling (“Deutsch”, “English”) and sets `lang` on the button.
- User content (names of goals, accounts, notes) is never translated.
- Design and test at 320 px in German: German text is usually 20–35 % longer.

## Colour

- Pages on `bg`, content groups on `surface`, fields and tracks on `surface-2`.
- Text in `ink`; secondary text in `ink-muted`; placeholders and chevrons in `ink-subtle`. All three meet 4.5:1 on `bg`, `surface` and `surface-2` in both themes; what may sit on which glass is governed by the table under “Glass”. On `accent-tint` only `ink` and `accent` are used.
- `outline` for borders of controls (input fields, Segmented, switch off): ≥3:1 on `bg`, `surface` and `surface-2`. `separator` is reserved for dividers.
- `accent` is the only colourful UI colour: primary action, active tab, switch on, links, progress, focus ring. Petrol by default (labelled “Teal” in the English UI); the user can choose blue, violet or berry in the settings (since 3.0.0: component `AppearanceSettings`, attribute `data-accent` on `<html>`). `accent`, `on-accent`, `accent-soft`, `accent-tint` and the focus ring change together; the app never switches the accent itself and never shows two accents at once. Text on `accent` is always `on-accent` – in dark mode `accent` is light and `on-accent` dark.
- `accent-soft` for soft backgrounds in content (`tinted` button, accent badge), `accent-tint` as an opaque surface (active tab, selected row, empty states).
- `success`, `warning`, `danger` only for status – always with an icon or a word, never colour alone. `danger` is also the text colour of destructive buttons; there is no red-filled button. Something that needs action (“Check balance”, an outdated balance) is always `warning` – in the `Banner` as in the `Badge`, with the same icon; `info` is for neutral notes that need no action.
- None of this can be customised. Apps don’t override tokens and don’t bring their own accent colour; they differ through content, names and images. The system itself makes two exceptions, both only by the user: the chosen accent (see above) and the soft data colours (see “Charts”).
- `data-1` to `data-6` are data colours and appear only in charts – never in controls, never as a text colour. Rules under “Charts”.

## Glass

A glass element is always the sum of five tokens – never just a semi-transparent surface:

| Part | Token |
|---|---|
| Fill | `glass-thin` · `glass-regular` · `glass-thick` |
| Background | `backdrop-filter: blur(blur-…) saturate(saturate-glass)` |
| Light rim | 1px `glass-rim` inside at the top, fading out downwards |
| Outline | 1px `glass-edge` outside |
| Shadow | `shadow-glass` (resting), `shadow-float` (floating freely) |

- `thin` for small controls over media, `regular` for bars, `thick` for sheets and menus.
- Text on glass – the thinner the glass, the less may sit on it:

| Material | Allowed on it | Contrast |
|---|---|---|
| `glass-thin` | only `ink` (icons, short labels) | ≥4.5:1 over any background |
| `glass-regular` | `ink`; `ink-muted`, `accent`, `danger` only over app content on `bg`/`surface` | `ink` ≥4.5:1 over any background |
| `glass-thick` | `ink`, `ink-muted`, `accent`, `danger` | ≥4.5:1 over any background |

- Over full-bleed images or video: `NavBar` and `TabBar` with `material="thick"`. `ink-subtle` never sits on glass there.
- Subtle means: no gradient in the fill, no light reflections, no distortion. The light rim is the only “shine” element.
- Without `backdrop-filter` support (old Android WebViews) glass falls back to `glass-thick` without blur; that stays readable.
- Native: iOS 26+ `glassEffect()` / `.regularMaterial`, Android `RenderEffect.createBlurEffect` with the same fill colours as a tint.
- Respect “Reduce transparency” (accessibility): then set all glass surfaces to `surface` or `surface-2`. The components do this with `prefers-reduced-transparency`; WebViews without this query set `data-reduce-transparency` on `<html>`.

## Typography

- Typeface: Geist and Geist Mono, shipped with the system as variable fonts (`fonts/`, SIL Open Font License, text in `licenses/`) – no fetching from Google Fonts. System font as the fallback; native apps may use SF Pro / Roboto Flex with the same scale. Amounts and key figures (`numeral`) are set in Geist, not Geist Mono: weight 650, tabular figures (`font-variant-numeric: tabular-nums`), tight letter spacing. Geist Mono stays in the system for code.
- One `large-title` per screen, at the top in the `NavBar`. Below it sections in `title-2`/`title-3` (`SectionHeader`, 3.19.0). Actions of a tab root sit on the right at the height of the large title; two icons as an `IconGroup` in a glass capsule. If any screen of the app has two actions, a single icon (notifications) also sits in an `IconGroup`: within one app all headers have the same shape.
- Header on sub-pages: the compact bar (`NavBar mode="inline"`) with Back (icon button), centred title and actions; at the very top without a bar surface, the glass surface fades in after about 24px of scrolling. `NavBar floating` (three floating glass chips) remains as a variant. Tab roots keep the large title; on scroll the compact bar appears with title and actions. The page title is always a level-1 heading (3.15.0). Header actions are icons with a `Tooltip`, not text buttons.
- Body text and list rows in `body`, subtitles in `subhead`, help texts in `footnote`. `caption` (11px) only for tab labels and badges.
- Support Dynamic Type / text size settings: sizes scale, line heights proportionally. The components multiply every font size and line height by `--pn-text-scale` (default 1); the app sets the value from the system setting.

## Spacing, radii, sizes

- 4-point grid: `space-1` … `space-10`. Page margin `space-4` (phone), `space-5` (large phones, tablets).
- Between list groups `space-6`, inside cards `space-4`.
- Radii grow with the surface: badges `radius-xs`, fields `radius-sm`, cards `radius-md`, media `radius-lg`, sheets and tab bar `radius-xl`, everything operable in a row `radius-pill`.
- Nested corners: inner radius = outer radius − gap (TabBar pill: `radius-xl` − 4px).
- Every touch target at least `size-touch` (44px); standard controls `size-control-md`. 32px-high controls (Chip, Segmented, `sm` buttons, Switch) extend their hit area invisibly to 44px. Icon buttons have a single size (`size-control-md`), including the close X in the sheet.

## Forms

- One field per row, `space-4` between fields.
- Label above the field, semibold in `ink`, `space-1` gap to the field; hint and error below, regular in `ink-muted` or `danger`.
- This applies to every input, not just text fields (since 2.8.0): chips, `Segmented`, `RadioGroup`, `Stepper` and `Slider` get their label through `FieldGroup` – same font, same colour, never a grey or home-made label. Exceptions are view switches and filters above a list, and selections directly under a section header.
- Field groups (a label over chips or radio options with another field below, such as “Date” with “Today / Yesterday” and “Other date”): `FieldGroup` with the label `space-1` above the chips as with a field; between the chips and the next field the normal field gap `space-4`.
- Recommendation: if a field has a live hint (“+€0.00 · Balance afterwards €1,080.00”), it is always there – even without input – and an error replaces it in the same place. That way a sheet does not change height while typing or on an error.

## Motion

- One curve for everything: `cubic-bezier(.3,.7,.4,1)` (`--pn-ease`); 180ms for press feedback (`--pn-dur-press`), 260ms for state changes (`--pn-dur-state`: switch, Segmented thumb, tab change), 350ms for sheets (`--pn-dur-sheet`).
- Press feedback: scale to 0.97 (IconButton 0.94), no colour flashes.
- Glass stays fixed while scrolling; the content moves underneath.
- “Reduce motion”: scaling and sliding off, crossfades only. Applies with `prefers-reduced-motion` or with `data-reduce-motion` on `<html>`.

## Focus and states

- Focus ring: 2px solid `focus`, 2px offset – ≥3:1 on all surfaces in both themes.
- Disabled: 40 % opacity (`opacity-disabled`), no interaction.
- Sheet and dialog manage focus: it moves inside on open, Tab stays inside, Escape closes, afterwards it returns to the trigger.
- Pressed list row: `surface-2`; selected row: `accent-tint`, all texts on it in `ink`.
- Selection in a `Chip`: inverted – `ink` fill, `bg` text. In `Segmented` (since 2.6.0): `accent-tint` thumb with `ink` text, because it switches views of the same data and does not set a filter; the `outline` border stays.

## Iconography

- Line icons on a 24px grid, stroke 1.75, round caps – the bundled `Icon` set has 58 icons, including `wifi-off` (offline), `wallet` (account), `banknote` (savings account), `coins` (cash), `arrow-left-right` (transactions) and `trending-up` (securities, investment); the same icons are available as SVG files under Assets › Icons. An icon carries exactly one meaning within an app: not the same symbol for two things (securities and exemption), not the app’s mark again as an account icon, no icon in amount fields (the currency sign is there).
- Status icons are fixed: success `check`/`check-circle`, warning `alert` (triangle), error `error` (circle with a cross), note `info`.
- For further icons use Lucide with stroke 1.75; natively SF Symbols (weight “Regular”) or Material Symbols “Outlined”.
- Icons in `ink`, `accent` when active. No emoji as icons.
- Counters on icons, tabs and sidebar entries (unread, needs action) are a number in an `accent` capsule, never just a dot; “9+” from 10. The count is also in the label for screen readers.

## Logo and app icon

The Pane mark stands for the system itself and is the default for apps that don’t have their own mark yet. If an app brings its own, the same rules apply to its app icon (construction, safe zone, don’ts). The files are under Assets › Brand.

- **Construction:** two rounded panes (`radius-lg` proportion, 12 of 38), the rear one offset to the top left. In front the full accent colour with a 1.5px light rim at the top, behind the same colour at 40 % opacity. The mark is 52 units wide, the front pane 38.
- **Wordmark:** “Pane” drawn from strokes (weight 5 at a mark height of 52 units, round caps), no typeface – there is no dependency on Geist. Mark and wordmark share a centre line; the logo exists for light (`pane-logo.svg`) and dark backgrounds (`pane-logo-dark.svg`).
- **Clear space:** at least a quarter of the front pane’s height all round (9.5 units, about 12px at a mark height of 64px). Nothing in it – no text, no edge.
- **Minimum size:** mark 16px high, logo 72px wide. Below that only the front pane as a surface in `accent`.
- **Colour:** always `accent` of the chosen variant (petrol, blue, violet, berry); on dark the dark variant (`#5ccfc8`, `#78aafb`, `#ad9dfc`, `#fe7ccb`). The wordmark is in `ink`. A single-colour logo entirely in `ink` is allowed where colour is not possible (stamp, fax, single-colour print).
- **App icon:** master 1024 × 1024 as a full-bleed square without its own rounding – iOS and Android apply their own mask (iOS about 22.4 % radius, Android circle or squircle). Background `accent` (light), mark in white: rear pane 38 %, front pane 92 % opacity. The mark sits in the safe zone, a circle with 66 % diameter around the centre (676px); the front pane has ≥5:1 against the background.
- **One file per accent:** `app-icon-petrol.svg` (default), `-blue`, `-violet`, `-berry`. The icon does not follow the accent chosen in the app by itself; operating systems only allow that through alternative app icons that the app ships and the user picks.
- **Never:** gradients, drop shadows, gloss or reflections in the mark; data colours (`data-1` to `data-6`) or status colours as the mark colour; a different aspect ratio or a rotated mark; the panes individually as an icon in the UI (that is what the `Icon` set is for); the mark on glass or on busy images without a surface underneath; resetting the wordmark in a typeface.

## Charts

- Form first, then colour: a single number is a `Stat`, a share of a goal is a `ProgressBar` or `ProgressRing`. A chart is only worth it when values are compared or a trend is shown.
- Trend over time: `LineChart`. Comparing sizes: `BarChart`. Split of a whole: `ShareBar`. Trend next to a key figure: `Sparkline`. There are no pie or donut charts for shares – close values cannot be compared in them.
- A single series uses `data-1`. Several series get `data-1` to `data-6` in exactly this order; a series keeps its colour even when others are hidden. There are never more than six series – the rest becomes “Other” or several small charts.
- When the point is one series, only it gets `data-1` and all others `data-muted`.
- Data colours and accent (since 3.0.0): the values of the six data colours never change, only their order – `data-1` is always in the hue of the chosen accent. Petrol: teal, orange, violet, magenta, blue, gold. Blue: blue, magenta, gold, teal, orange, violet. Violet: violet, magenta, gold, teal, orange, blue. Berry: magenta, blue, gold, teal, orange, violet. The order is chosen so that neighbours stay distinguishable even with red-green deficiency (ΔE ≥ 12); the same order applies to the soft colours. Apps therefore never assume that `data-1` is teal and never bind meaning (such as a category) to a fixed data colour, but to the position.
- Soft data colours (since 2.7.0): whoever wants calmer, more harmonious charts turns them on themselves – `data-palette="soft"` on `<html>`, set by `PaletteSwitch` or, together with the accent choice, by `AppearanceSettings` in the settings (“Appearance”). They only replace `data-1` to `data-6` with `data-soft-1` to `data-soft-6`: the same hue in the same order, less saturation, `data-1` in the hue of the accent. Text, controls and status colours stay unchanged.
- The price: the soft colours are below the 3:1 that WCAG requires for graphics – light from 2.3:1 (on cards from 2.7:1), dark from 3.3:1. That is why they are never the default, the app never turns them on itself, and the component’s “Lower contrast” note stays visible. Legend, values and the table for screen readers still apply; neighbours stay distinguishable with red-green deficiency (ΔE ≥ 13). A view never mixes both sets.
- Colour alone never carries meaning: from two series on there is always a legend, and every chart also provides its values as a table for screen readers.
- Text in a chart is `ink` or `ink-muted`, never a data colour and never on a coloured surface. Numbers in the format of the language.
- Status colours stay status: `success`, `warning` and `danger` are not data series. A change (“12 % less”) is a `Badge` next to the chart.
- One axis per chart. Two quantities with different units are two charts, one below the other.
- Restrained marks: lines 2px, bars at most 24px wide and rounded 4px at the data end, grid lines as a `separator` hairline, never dashed. Between adjacent areas 2px in the background colour.
- Charts sit in a `Card` on `surface`, never on glass. Full width on the phone, at most one chart per screen height.
- If an app needs more (zoom, many series, other forms), it may use a chart library – with the same rules: data colours in a fixed order, font and text colours from the tokens, `separator` for grid lines, no shadows, no gradients, no 3D effects.
- Maps are content, not the control layer: markers in `accent` with an `on-accent` icon, controls on top as `IconButton` and `Chip` on thin glass, place details in a `Sheet`.

## Long texts

- Buttons, dialog actions, tabs, chips, segments and badges stay on one line and are truncated with “…”; two dialog actions that don’t fit side by side stack. Choose labels so that they fit at 320px width – tab labels at most about 10 characters (check the German text).
- Only a `block` button wraps, to at most two lines (3.22.0): it has the line to itself, and a cut primary action no longer says what it does. Short labels still come first; wrapping is the safety net for 320px, large text and longer languages.
- The title of a `ListRow` stays on one line and is truncated with “…”; the subtitle wraps, at most two lines. Dialogs, toasts, banners and empty states wrap.
- No automatic hyphenation (since 2.6.0): words are never split in the middle, not even in narrow columns. If a long word doesn’t fit, it breaks only as a last resort. A German name like “Weihnachtsgeschenke” therefore stays on one line with “…”, not on two.
- The value on the right of a `ListRow` takes at most 45 % of the width; long values belong in the subtitle.
- Never shrink the font to make something fit. First phrase it shorter, then wrap.

## Feedback and loading

- Confirming a completed action: `Toast` (disappears by itself, at most one action such as “Undo”). While a sheet is open on the phone it sits at the top; if the action closes the sheet, it appears at the bottom straight away.
- A state that stays until it is resolved (offline, payment failed, trial ends): `Banner` at the top of the content.
- A decision that cannot be undone: `Dialog` with the safe action first. Never just a toast after deleting without a way back.
- Form errors appear at the field, not in a toast.
- Loading under one second shows nothing. After that: `Skeleton` if the shape of the content is known, otherwise `Spinner`; in buttons `loading`. If progress is measurable (upload, steps), `ProgressBar`.
- Empty lists get an `EmptyState` with the next sensible step.
- If the app has a server and is offline:
  - At the top of the content a `Banner` `warning` “You are offline” with the time of the last fetch (“As of: today, 14:05.”) and one sentence on what works again once the connection is back.
  - Pages show the last loaded state, without `Skeleton`.
  - Actions that change data are disabled, not hidden. In a sheet a line with `wifi-off` and the reason sits above the buttons; the primary action is `disabled`. Read actions (filter, export) stay usable.
  - Signing out or switching account offline: the `Dialog` names the consequences (the saved state is deleted, signing in again only with a connection).
  - If an app can write offline, the `Toast` after saving says “Will be sent once you are online.” and the banner counts the waiting changes.
- Saving failed: `Banner` `danger` “Not saved” in the sheet directly above the buttons, with the action “Retry”. The input stays.

## Larger screens

- Below `breakpoint-md` (600px): one column, page margin `space-4`.
- From `breakpoint-md`: page margin `space-5`, content column at most `size-content-max` and centred; sheets at most `size-sheet-max`, the `TabBar` stays a centred capsule (at most 400px).
- From `breakpoint-lg` (840px): two columns – list on the left (320–400px), detail on the right (`SplitView`). The `NavBar` belongs to its column. From here the rules under “Desktop” also apply.
- Touch targets and font sizes stay the same on every screen; only the space grows.

## Desktop

Pane stays a mobile system. On wide screens the arrangement changes, not the language: the same tokens, the same components, one primary action per screen, glass only for the control layer.

- **Navigation:** from `breakpoint-lg` (840px) the `Sidebar` replaces the `TabBar` – first as a narrow rail with icons only (`size-sidebar-rail`), from `breakpoint-xl` (1200px) expanded with labels (`size-sidebar`). `AppShell` handles the switch; the navigation is defined once.
- **Header bar:** the compact `NavBar` becomes a floating glass capsule (`radius-xl`, `glass-edge`, `shadow-float`), as wide as the content column, with `space-3` gap at the top – no bar that ends abruptly in the middle of the screen. The large title sits on `bg` without a glass surface. Sub-pages use the same capsule; only the `floating` variant has none – there the chips float as on the phone, across the width of the content column.
- **Sidebar:** it is part of the control layer, so made of glass, with `space-3` gap to the edge. The active entry looks like the active tab: `accent` on `accent-tint`. At most seven entries per group; the first five appear in the `TabBar` on the phone. Counters sit as an `accent` capsule on the right of the entry, as on `TabBar` and `IconButton`. Switching household, account or workspace sits at the top of the expanded sidebar (from 1200px); on the phone and in the narrow rail (840–1199px), where there is no room for its name, it sits below the page title – never in both places.
- **Content:** at most `size-page-max` wide and centred, page margin `space-6`. Body text stays at `size-content-max` – wider reads worse. Key figures in three to four columns, forms in one column.
- **Density:** with mouse or trackpad set `data-density="auto"` on `<html>`: controls become 36px instead of 44px high, text 96 % (up to 2.5.0: 88 % – footnotes dropped to about 11px). `auto` applies only from 840px with a fine pointer; touch devices keep 44px however wide they are. `data-density="compact"` forces it.
- **Pointer and keyboard:** everything is reachable by keyboard, the focus ring is always visible. Icon buttons get a `Tooltip`. Right-click opens a `Menu` at the pointer; keyboard shortcuts are shown in the menu (`shortcut`), not hidden in tooltips.
- **Overlays:** from 840px a `Sheet` appears as a centred window instead of from the bottom and cannot be swiped away. `Dialog` and `Toast` stay as they are.
- **Data:** from `breakpoint-md` lists may become a `Table`, with `Pagination` below. `Tabs` separate areas of a page; from three levels deep a `Breadcrumb` shows the path.
- **What does not happen:** no second accent colour next to the chosen one, no font smaller than `caption`, no hover-only functions. What only appears on hover does not exist for touch.

## Layers

- Order from bottom to top: content, `layer-bar` (NavBar, TabBar; the sidebar one step above), `layer-scrim`, `layer-sheet`, `layer-menu`, `layer-dialog`, `layer-toast`. The components set their layer themselves; custom z-index values are not needed.

## Pointer devices

- Hover exists only with mouse or trackpad (`hover: hover`): a `hover` overlay on the control, no other colour, no movement. There is no hover state on touch.
- Controls with `accent` or `danger` text on a tinted surface or glass (`tinted`, `destructive`, active tab, toast action) stay unchanged on hover – the overlay would push their contrast below 4.5:1.

## For different kinds of apps

- **Finance / dashboards:** key figures as `Stat` in a `StatGroup` (amounts never wrap, tiles grow with them); periods via `Segmented`; amounts in `ListRow value`; budgets and goals with `ProgressBar` or `ProgressRing` (a single goal as the head of a detail page as a half ring, `shape="half"`, with a large icon in the arc); trends as `LineChart`, comparisons as `BarChart`, splits as `ShareBar`.
- **Social / media:** images as `MediaTile`, on top `IconButton` (thin) and `Chip` filters; people as `Avatar`; several images in a `Carousel`; if a photo is missing, an `Artwork` takes its place. Glass shows most here.
- **Productivity / utility:** `AppShell` as the frame, `List` with `ListRow` as the backbone, `SearchField` in the `NavBar`, FAB as `IconButton variant="accent"`; forms from `TextField`, `Select`, `DateField`, `Checkbox`; help and details in an `Accordion`.
- **Commerce / booking:** the checkout action in the `ActionBar` at the bottom, price on its left; quantities with `Stepper`, ratings with `Rating`, preferred date in the `Calendar`, order status as a `Timeline`; details in a `Sheet`.
- **Health / calm apps:** `accent-tint` surfaces for empty states and summaries, daily goals as `ProgressRing`, values with `Slider`; little glass, lots of `bg`.

Not in the system: swipe gestures on list rows and pull-to-refresh. Both come only after testing on real devices.
