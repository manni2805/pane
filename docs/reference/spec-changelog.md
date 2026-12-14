# Changelog

Pane has a version number following the pattern major.minor.patch. In code it is `Pane.version`.

- **Major** (2.0.0): something that breaks existing apps – a token or property is renamed or removed, the structure of a component changes.
- **Minor** (1.4.0): something new is added, existing things keep working – new components, tokens, properties.
- **Patch** (1.3.1): fixes without new features.

Every app notes which version it is on and upgrades deliberately. Every change to the system gets an entry here, newest first.

## 3.22.0 – 14 December 2026

New: a field for one-time codes, and two improvements for narrow screens, found while FinTrack built its two-factor screens. Existing tokens, classes and properties keep working.

**Added**
- `CodeField` (new component): the field for one-time codes – one native input that keeps digits only (also from a pasted “123 456”), holds `length` of them (default 6; a digit too many is refused, a pasted complete code replaces everything), shows them in tabular figures with `space-1` between them, reports the complete code (`onCompleted`) and announces an error that appears while it has the focus. Classes `pn-code-field` and `pn-field-alert`.

**Changed**
- `Button`: the label of a `block` button wraps to at most two lines, about equally long and centred, before it is cut with “…”. All other buttons, dialog actions, tabs, chips, segments and badges stay on one line; a label that fits on one line looks as before.
- `Sheet`: a presented sheet reserves the real height of its actions, so that a field or button that gets the focus is never hidden behind them (WCAG 2.4.11) – a field with its label and two lines of hint or error.
- `Pane.version` is `3.22.0`.

## 3.21.0 – 14 December 2026

Extends the exception of 3.20.0 to accounts with a second factor. Existing tokens, classes and properties keep working.

**Changed**
- `Dialog`: signing in again may have a second step for the one-time code. The code field replaces e-mail and password in the same dialog; title, safe action and rules stay, focus moves to the code field, and a `plain` button may switch the field to a recovery code. All other input stays in a `Sheet`.
- `Pane.version` is `3.21.0`.

## 3.20.0 – 12 December 2026

A narrow exception to an existing rule, found in FinTrack's re-login dialog. Existing tokens, classes and properties keep working.

**Changed**
- `Dialog`: still not for forms – except signing in again after the session expired during an input. That dialog holds a short form (the known e-mail and the password) in a native `<form>`, Enter submits, “Sign in” is the `primary` action and the safe action names the consequence (“Discard input”); it may ignore Escape, since closing would lose the input. All other input stays in a `Sheet`.
- `Pane.version` is `3.20.0`.

## 3.19.0 – 10 December 2026

New: five generic building blocks FinTrack asked for instead of building them itself. Existing tokens, classes and properties keep working.

**Added**
- `SectionHeader` (new component): the header of a section, a real heading (level 2–6, default 2; level 2 in `title-2`, deeper levels in `title-3`) on the left and at most one action on the right – “Show all” (`plain` `sm`, built-in text, screen-reader label “Show all {what}”) or an action of its own such as “Add savings rate” (`tinted` `sm`). Classes `pn-section-head` and `pn-section-title`.
- `ListRow`: `disabled` – the row fades to `opacity-disabled`, takes no tap, click or focus, and a button row is announced as unavailable (`aria-disabled`), e.g. a choice that needs a connection while offline. Class `pn-row-item-disabled` on the list item.
- `Button`: `trailingIcon` – an icon after the label (`chevron-down` for a button that opens a choice); it stays visible when the label is cut.
- `TextField`: `describedBy` – ids of further elements that describe the field (a checklist of password rules), appended after the field's own description.
- `Avatar`: `shape="square"` for logos of brands, banks and places – `radius-xs`, the picture shown whole, initials in `ink` on `surface-2`, no person icon (class `pn-avatar-square`). Round stays for people.
- `Pane.version` is `3.19.0`.

## 3.18.0 – 7 December 2026

New: three things the brand book already asked for but no component offered, found while comparing the FinTrack specification with the Angular library. Existing tokens, classes and properties keep working.

**Added**
- `Sheet`: the offline line above the buttons is an element of the class `pn-sheet-offline` (`wifi-off` at 14px and the reason, set like a field hint in `ink-muted`), first in the actions; the disabled primary action points at it with `aria-describedby`. In Angular `PnSheetOffline`.
- `Segmented`: an option can name its language (`lang`); the option carries it as its `lang` attribute, for the language switch (“Deutsch”, “English”) of the brand book.
- `TextField`: `prefix` and `suffix`, a short text inside the field before or after the value (`pn-field-affix`, same size as the value, `ink-muted`, `space-1` from the value), e.g. the currency sign of an amount field. Screen readers hear it once, as part of the description.
- `Pane.version` is `3.18.0`.

**Fixed**
- `Sheet`, `Dialog`: on desktop browsers with classic scrollbars a strip as wide as the scrollbar stayed undimmed at the right edge of a presented overlay. The gutter that `scrollbar-gutter: stable` (3.14.1) reserves cannot be painted by a fixed scrim. While the page is locked, the gutter goes to the overlay (`scrollbar-gutter: auto` on `<html>`) and the body is padded by its width, so the page still does not move.

## 3.17.4 – 3 December 2026

Fixes found while porting the remaining components to Angular.

**Fixed**
- `Amount`: the muted cents keep 4.5:1 (WCAG 1.4.3). They are the inherited colour mixed half with `ink-muted` instead of 55 % opacity, which gave 3.9:1 for `ink` and 2.3:1 for `success` in light. With increased contrast the mix is 75 %; the system setting `prefers-contrast: more` now also reaches amounts with cents.
- `components.css`: a disabled `Chip` and a disabled `Rating` fade to `opacity-disabled`; the icon of a cut `Chip` no longer shrinks.
- `components.css`: a disabled field (`TextField`, `TextArea`, `Select`, `DateField`, `SearchField`) fades to `opacity-disabled`.
- `components.css`: a disabled entry of a presented `Menu` stays faded.
- `Segmented` and `TabBar`: the lifted thumb stays under the finger. It is positioned with `translate` instead of `transform`, which the `scale` of the lift had stretched, so the thumb was drawn too far to the right.
- `angular-components.md`: the helper types have the prefix `Pn`; new section “Decisions while porting”.
- `MultiSelect`: the focus ring of the checkboxes is no longer cut off in the panel.
- `AppearanceSettings`, `PaletteSwitch`: the German title is “Weichere Diagramme”; the longer one was cut off on phones.
- `Segmented`: arrow keys with Alt, Ctrl or Meta stay with the browser.
- `Pane.version` is `3.17.4`.

## 3.17.3 – 3 December 2026

Fix: two gaps of the `IconButton`, found while porting it to Angular.

**Fixed**
- `components.css`: `.pn-icbtn[disabled]` fades to `opacity-disabled` and takes the pointer off, as the brand book requires for every disabled control.
- `IconButton`: the default counter text for screen readers names the visible number (“9+ new” instead of “12 new”), so that the visible label is part of the name (WCAG 2.5.3).
- `Pane.version` is `3.17.3`.

## 3.17.2 – 3 December 2026

Fix: the disabled `Segmented` looked enabled. The brand book requires 40 % opacity for every disabled control; `components.css` had no rule for the Segmented (reported in the Angular library, manni2805/pane#11).

**Fixed**
- `components.css`: `.pn-seg-disabled` fades the whole group to `opacity-disabled` and takes the pointer off its options.
- `Segmented` component doc: disabled state described (class, no interaction, `aria-disabled` on the group).
- `Pane.version` is `3.17.2`. No token, markup or API of other components changed.

## 3.17.1 – 30 November 2026

Documentation in English (reason: the repositories are English). No change to components, tokens or behaviour.

**Changed**
- Brand book (README), component READMEs, this changelog (formerly `Aenderungen.md`), token descriptions in `tokens.json`, comments in `bundle.js`, `bundle.css` and `index.d.ts`, and the previews are now English.
- `Pane.version` is `3.17.1`. Apps on 3.17.0 run unchanged; the only difference is in comments and documentation.

**Notes**
- Pane’s German UI texts (the `de` side of the built-in texts) are unchanged; they are product text, not documentation.

## 3.17.0 – 30 November 2026

English as a second language (reason: FinTrack becomes bilingual, the repositories become English).

**New**
- Pane reads `<html lang>` on load (`de` or `en`). Pane’s own texts exist in English (navigation, close, loading, pages, calendar, rating, carousel, colour choice, multi-select, chart labels).
- Number and date formats in charts and the calendar follow the language (`de-DE` / `en-GB`).
- `Amount`: without `decimal` the decimal separator follows the language.

**Changed (rules)**
- Brand book, “Tone and copy”: number formats per language, new section “Language” (`lang` before `bundle.js`, the switch, never translate user content).

## 3.16.0 – 30 November 2026

Preparing development: rules for states shown by the prototype “FinTrack – Referenz v1”. No change to components or tokens.

**New**
- Icon `wifi-off` for the offline note (previously only in FinTrack), also as SVG; now 58 icons.

**Changed (rules)**
- Brand book, “Feedback and loading”: offline for apps with a server (banner with “As of: …”, changing actions disabled with the reason in the sheet, read actions remain, signing out offline names the consequences, a variant for apps that write offline) and saving failed (banner `danger` above the buttons, input stays).

## 3.15.0 – 30 November 2026

From the UI review of “FinTrack – Reviewed 2.0”: what FinTrack bridged itself is now in Pane.

**New**
- `Sheet.actions`: buttons at the bottom edge that stay visible while scrolling. A glass surface lies behind them only when more content follows (`container-type: scroll-state`; older browsers always show it). The same as the class `pn-sheet-actions`.
- `NavBar.heading`: the title is a level-1 heading (large as `h1`, compact with `role="heading"`). `heading={false}` for a second bar shown at the same time.
- Icons `arrow-left-right` (transactions) and `coins` (cash), also as SVG; now 57 icons. `grid` is now also in the `IconName` type.

**Fixed**
- `Dialog`: actions broke inside a word (“Zurücksetze-n”) as soon as a label had about twelve characters. They stay on one line; if two don’t fit side by side, they stack, as documented.
- `AppShell`: the labels of the narrow sidebar were behind the header on hover (both on `layer-bar`). The sidebar sits one step above.
- `NavBar`: the large title broke inside a word (“Freistellun-g”). It now breaks only as a last resort; below 360px the actions sit above the title.
- `IconGroup`: the buttons were 40 × 40px instead of `size-touch` (44px). Every button is now as large as the capsule is high; the capsule stays 88px wide.

**Changed (rules)**
- Brand book: sub-pages use the compact bar, `floating` is a variant. Where actions go: “+” in the header, section action `tinted` `sm`, edit in the “More actions” menu.
- `Sheet`/`Button`: stacked buttons at the bottom edge are all `lg` + `block`.
- `Sidebar`: switching household or account sits only at the top of the expanded sidebar; in the narrow rail it sits below the page title as on the phone.
- Iconography: no icon in amount fields; `wallet` means account, not money in general.

## 3.14.1 – 26 November 2026

The page no longer jumps when a `Sheet` or `Dialog` opens.

**Fixed**
- On computers with a visible scrollbar (e.g. Windows) the scroll lock hid the scrollbar. The page became wider and shifted to the right, and back on close. `html` now always keeps space for the scrollbar with `scrollbar-gutter: stable`. Nothing changes on phones or with overlay scrollbars (macOS).

## 3.14.0 – 26 November 2026

`Sidebar` / `AppShell`: entries for the phone only.

**New**
- `NavItem.desktop: false` hides an entry in the sidebar but keeps it in the `TabBar` (counterpart of `mobile: false`). Example: a “More” tab whose contents sit directly in the sidebar on desktop. Sections without visible entries are dropped.

## 3.13.5 – 26 November 2026

`AppearanceSettings` and `PaletteSwitch`: colour dots in the row instead of an info text below.

**Changed**
- The note about the lower contrast below the list is dropped. The six chart colours now sit in the row “Softer chart colours” below the subtitle, which is shortened to “Lower contrast”.
- The contrast values (light from 2.3:1, dark from 3.3:1) remain in the component documentation.

## 3.13.4 – 23 November 2026

`ShareBar`: `muted` is now documented.

**Fixed**
- A part with `muted: true` is neutral grey and takes no series colour (e.g. “Unassigned”). The component could already do this; it was only missing in the `ShareBarPart` type in `index.d.ts`.

## 3.13.3 – 23 November 2026

`MultiSelect`: the whole field is tappable.

**Fixed**
- Tapping the arrow on the right did not open the dropdown, only the text was active. Now every tap on the field opens and closes it, including arrow and edge.

## 3.13.2 – 23 November 2026

`MultiSelect`: the dropdown is no longer cut off.

**Fixed**
- On open the panel measures the space to the edge of the screen (inside a `Sheet` or `Dialog` to its edge). If there is not enough room below, it opens upwards when there is more room there. The list is limited to the free space and scrolls.

## 3.13.1 – 23 November 2026

`MultiSelect`: dropdown instead of a sheet.

**Changed**
- The selection opens as a glass dropdown directly below the field (checkbox rows, below them “Reset”). It closes with a tap outside or with Esc. At the right edge of the screen the panel aligns itself to the left.
- Removed: `title` and `doneLabel` (there is no sheet and no “Done” button any more).

## 3.13.0 – 23 November 2026

New: `MultiSelect` – multi-select field.

**New**
- `MultiSelect` looks like `Select` but opens a `Sheet` with `Checkbox` rows and the actions “Reset” and “Done”. Properties: `label`, `options`, `value`/`defaultValue` (string[]), `onChange(values)`, `placeholder` (default “All”), `summary(selectedOptions)` for the text when something is selected (e.g. “2 accounts”), `title`, `resetLabel`, `doneLabel`, `hint`, `error`, `icon`, `disabled`.
- An empty selection means “all” and shows the placeholder.

## 3.12.4 – 22 November 2026

`TabBar`: horizontal padding for long labels.

**Fixed**
- With a long selected tab (e.g. “Freistellung”) the ends of the outer letters stuck out of the round selection at the bottom. The tab now has 8 px instead of 2 px padding left and right; the selection encloses the whole label.

## 3.12.3 – 22 November 2026

`TabBar`: long labels are no longer cut off.

**Fixed**
- All tabs still share the bar evenly, but a tab is at least as wide as its label (`min-width: fit-content`). “Freistellung” previously showed as “Freistellu…”, especially when the tab was selected (bold).
- The label is at most 84 px wide and truncated with an ellipsis beyond that, so the bar does not overflow with very long names.

## 3.12.2 – 20 November 2026

`IconGroup`: a single action is a circle.

**Fixed**
- An `IconGroup` with only one button (e.g. the bell in the calendar) was 50 × 44 px, i.e. oval, because the horizontal padding is meant for two buttons. It is now 44 × 44 px (width = height); with two actions everything stays as before.
- The buttons in the group are never larger than the capsule: 34 instead of 40 px at compact density (desktop), unchanged 40 px on the phone.

## 3.12.1 – 19 November 2026

`ProgressRing`: dot at the end of the arc fixed.

**Fixed**
- When the value dropped (e.g. 100 % to 0 %), the arc overshot below zero and briefly showed a dot at the other end. The overshoot now only applies when growing to a value clearly below full; when dropping and just before full the arc runs smoothly without overshoot. At value 0 the arc fades out so that the round cap draws no dot.

## 3.12.0 – 19 November 2026

`Dialog` and `Tabs`: motion.

**New**
- `Dialog` pops up from a slightly smaller shape and springs back; the buttons lift when pressed, like `Button`.
- `Tabs`: an underline springs from tab to tab (instead of one line per tab fading in). The content of the selected tab fades in with a slight upward slide.

**Notes**
- With reduced motion: dialog only fades, the underline jumps, tab content without animation.
- FinTrack does not use `Tabs` at the moment; the component was checked on its own.

## 3.11.0 – 19 November 2026

`Menu`: press, drag and release as on iOS.

**New**
- Pressing and holding a menu button (`aria-haspopup="menu"`) opens the menu after 0.3 seconds. Dragging the finger onto an entry moves a glass highlight along (springing from entry to entry); releasing picks the entry. Releasing outside closes the menu.
- A normal tap, holding without moving and the keyboard work as before; the menu then stays open.

**Notes**
- Menu buttons have `touch-action: none` and no text selection so that dragging does not scroll. With reduced motion the highlight does not slide, it only fades in.

## 3.10.0 – 19 November 2026

`ProgressRing` and `Banner`: motion.

**New**
- `ProgressRing` starts empty and fills when it appears; the arc overshoots slightly at the end (full ring: without overshoot). Value changes also animate smoothly. `aria-valuenow` always shows the real value.
- `Banner`: “Ignore” (`secondaryAction`) and the close button first let the note shrink smoothly (fade, scale down, height to 0); then the banner calls `onClick` or `onClose`.

**Notes**
- With reduced motion: ring without animation, the banner calls back immediately.

## 3.9.0 – 19 November 2026

`Chip`: Liquid Glass motion.

**New**
- The chip lifts when pressed (1.07) with a light rim and springs back. When the selection changes it fills smoothly and pops briefly once.
- With reduced motion: no lift, no pop.

## 3.8.0 – 19 November 2026

`Switch`, `Toast` and counters (`IconButton.badge`, `TabBar` badge): Liquid Glass motion.

**New**
- `Switch`: the knob stretches when pressed, turns glassy light with a soft shadow and rim, and springs into place when toggled. A short tap also triggers a small stretch.
- `Toast` grows out of a small capsule at the bottom (spring); the content fades in once the glass is wide enough. Closing is a quick contraction.
- Counters pop when they appear and again when the number changes.

**Notes**
- With reduced motion: switch without stretch and shadow, toast only fades, counters without pop.

## 3.7.0 – 19 November 2026

`Sheet`, `Button` and `IconButton`: Liquid Glass motion.

**New**
- `Sheet` flies in from the bottom and springs back slightly (about 3 % overshoot, token `--pn-spring-soft`). When dragging the grabber the glass stretches along the pull and narrows at the sides; on release it springs back or closes.
- `Button` and `IconButton` lift when pressed (scale 1.05, `lg`/`block` 1.02, IconButton 1.09) with a light rim; on release they spring back. Filled and tinted buttons also get a sheen and soft glow, `plain` a hover background.

**Changed**
- Press feedback is no longer a shrink (previously 0.97 / 0.94) but a lift.
- A sheet that is only mounted into the tree on open (as FinTrack does) now also starts at the bottom and flies in; previously it appeared in place immediately. Also applies to `Dialog`.

**Notes**
- The sheet extends 48px below the screen edge so that no gap appears while overshooting.
- With reduced motion: only fading, buttons without scaling, rim and sheen.

## 3.6.2 – 19 November 2026

`Menu`: fluid morph animation like Liquid Glass.

**Changed**
- The glass is pulled out of the button like a drop: first it stretches sideways while the height follows, then it drops down, overshoots slightly and settles (squash and stretch). The corners relax from round to the menu radius. Entries come into focus from a slight blur.
- Closing pulls the glass back into the button in the same way, faster.

**Notes**
- Implemented with keyframes on `clip-path` and `transform` of the glass; the start shape comes as CSS variables `--pn-mt/-mr/-mb/-ml/-mrad` from the position of the button.
- With reduced motion still only fading.

## 3.6.1 – 19 November 2026

`Menu` emerges from its button and sits on top of it, as on iOS.

**Changed**
- The menu now sits over the trigger instead of below it: top right corner on the corner of the button (or of the whole `IconGroup`, so that no edge of the group sticks out). Without space below it opens upwards, flush with the bottom edge.
- It starts exactly in the shape of the button (place, size, round). The button fades out while the menu is open and comes back while the menu shrinks back into it. Counters of the group fade out with it.

**Fixed**
- The animation is now on the glass itself instead of the positioning frame. Previously `clip-path` on the frame cut off the backdrop blur, and content showed through the menu clearly.

## 3.6.0 – 19 November 2026

`Menu` opens with a glass animation.

**New**
- The menu grows out of its trigger: it starts as a capsule the size of the button at the corner it hangs from (bottom/top, right/left), then springs (`--pn-spring`) to full size. Entries follow staggered (28 ms per entry). Inner light rim as on the glass thumb from 3.4.0.
- Closing runs back quickly (220 ms) without overshoot.

**Notes**
- With reduced motion: only fading, no growing, no stagger.
- No API change. Applies to the menu with `open`, not to the embedded `MenuPanel`.
- Introduced from FinTrack – Reviewed (menu at the top right).

## 3.5.1 – 19 November 2026

`Amount` now exists only for large numbers.

**Changed**
- The list variant `size="md"` is removed. `Amount` always has the large presentation (cents 60 %, semibold, muted). `size` is ignored and marked as deprecated in the types.
- Fixed rule: amounts in lists, card rows, tables and input fields stay normal.

**Notes**
- Decision from FinTrack – Reviewed: muted cents in lists looked restless.

## 3.5.0 – 19 November 2026

New component `Amount`: cents step back.

**New**
- `Amount` with `size="lg"` (large numbers: cents including currency at 60 % size, semibold, muted) and `size="md"` (rows: same size, weight 500, muted). Muted via opacity of the inherited colour so that +/− amounts keep their hue.

**Changed**
- `Stat` automatically puts a string value into `Amount size="lg"`. Values without cents (“1.284 €”, “18 %”) look as before.

**Notes**
- Do not use in tables and input fields.
- Introduced from FinTrack – Reviewed.

## 3.4.0 – 19 November 2026

`TabBar` and `Segmented`: selecting by sliding, and a thumb with a glass animation.

**New**
- Sliding: put a finger (or the mouse) on the bar and drag sideways. The thumb follows the finger, the target below is highlighted, the selection happens on release. Tapping works as before. Only from 8px of movement does it count as sliding; vertical page scrolling stays possible (`touch-action: pan-y`).
- Glass effect: when pressing the active selection or while sliding, the thumb lifts (larger, semi-transparent, light rim, shadow). It stretches with the speed, and what lies beneath it is slightly magnified. On release it springs onto the selection with a small overshoot.
- Motion tokens `--pn-spring` (spring curve, `linear()` with a `cubic-bezier` fallback) and `--pn-dur-spring`.

**Changed**
- TabBar: the active pill is now a separate sliding thumb behind the tabs, no longer the tab’s background. Appearance at rest unchanged.
- Segmented: the thumb is measured from the segments (px instead of `calc`); the curve is now the spring instead of `--pn-ease`.

**Notes**
- With reduced motion (system or `data-reduce-motion`): no magnification and no spring, the thumb jumps. With `data-reduce-transparency` the thumb stays opaque.
- No API change; existing apps keep running unchanged.
- Introduced from FinTrack – Reviewed (main menu, deposit/withdrawal, filters).

## 3.3.1 – 16 November 2026

Fix for the icon `more` (three dots).

**Fixed**
- The three dots of `more` were drawn as small rings and therefore looked hollow. They are now filled dots (`currentColor`, without stroke). This applies wherever the icon is used: menus in the NavBar, row menus, IconButton. The SVG under Assets › Icons is updated.

**Notes**
- In code there is a small list of filled icons for this (`FILLED_ICONS`); all other icons stay line icons.

## 3.3.0 – 16 November 2026

`Banner` gets a second button.

**New**
- `Banner.secondaryAction` (`label`, `onClick`): sits next to `action`, in a muted colour, e.g. “Ignore”. Without `secondaryAction` the banner looks as before.

**Notes**
- Introduced from FinTrack – Reviewed (note “balance not changed for a while”).

## 3.2.0 – 16 November 2026

New icon `grid`.

**New**
- Icon `grid` (four tiles, 55 icons in total) for layout and arrangement. Also as SVG under Assets › Icons.

**Notes**
- Introduced from FinTrack – Reviewed: the menu item “Layout” had no icon because none in the set fitted.

## 3.1.0 – 16 November 2026

`ShareBar` can show parts in neutral grey.

**New**
- `ShareBarPart.muted`: the part gets `data-muted` (grey) instead of a series colour, e.g. for “Unassigned” or “Freely available”. Grey parts use none of the six data colours and don’t count towards the limit of six; they come last.

**Notes**
- Without `muted` nothing changes. “Other” stays grey as before.
- Introduced from FinTrack – Reviewed (chart “Savings by goal”).

## 3.0.0 – 16 November 2026

The accent colour is no longer fixed. Pane now has four accents – petrol (default), blue, violet and berry –, the data colours follow the chosen accent, and a new component switches both. A new section “Logo and app icon” brings the wordmark and icons as SVG.

**Why a major version:** until now an app could assume that `accent` is always petrol and `data-1` always teal. That is only true by default now. Apps that hard-coded colours must check that they use the tokens rather than the values. Whoever changes nothing stays on petrol and sees the same colours as before.

**New**
- `data-accent="blue|violet|berry"` on the `<html>` element (petrol = attribute missing). It also applies to nested `[data-theme]` regions.
- Tokens per accent: `accent-petrol|blue|violet|berry`, plus `on-accent-*`, `accent-soft-*` and `accent-tint-*` (light and dark).
- Data colours as hue tokens: `data-teal`, `data-orange`, `data-violet`, `data-magenta`, `data-blue`, `data-gold`. `data-1` to `data-6` are now aliases of them; the order follows the accent so that the first data colour matches the interface. Distances and colour-vision-deficiency distances of neighbouring colours stay checked (normal ΔE ≥ 15.5; colour vision deficiency ≥ 12.2).
- Component `AppearanceSettings` (“Appearance”): accent colour and softer chart colours in one list group. Stores the choice with `accentKey` and `paletteKey`.
- Section “Logo and app icon” with `assets/Brand`: mark, wordmark (light and dark) and app icons per accent as SVG.

**Changed**
- `data-soft-6`: olive gold is now ochre (light `#a58510`, dark `#9f7e1f`) so that magenta and gold stay apart in the soft palette even with colour vision deficiency.
- `PaletteSwitch` stays usable unchanged; `AppearanceSettings` combines it with the accent choice.

**Notes**
- The copies Pane Blau, Pane Violett and Pane Beere stay on 2.7.0. They know neither `FieldGroup` nor 3.0.0.
- In your own code never assume that `accent` is petrol or `data-1` teal: always use the tokens.

## 2.8.0 – 16 November 2026

From “FinTrack – Reviewed”. Existing apps keep running unchanged; the new component is optional.

- New: `FieldGroup` – visible label (13px semibold, `ink`, as with `TextField`) above a group of controls without a label of their own: chips, `Segmented`, `RadioGroup`, `Stepper`, `Slider`. Optional `hint` or `error` below; a named group for screen readers. Spacing: label `space-1` above the first element, `space-2` between the elements.
- Rule (brand book, forms): input labels are the same throughout the app – semibold in `ink`. Whoever asks a question above chips or a selection uses `FieldGroup` instead of a home-made grey label.

## 2.7.0 – 16 November 2026

Existing apps keep running unchanged; the soft data colours are a user opt-in.

- New: soft data colours – tokens `data-soft-1` to `data-soft-6` (light and dark). With `data-palette="soft"` on `<html>` they replace `data-1` to `data-6`; the same hue and the same order, less saturation, `data-1` in the hue of the accent colour. Only charts are affected; text, controls and status colours stay.
- New: `PaletteSwitch` – a setting with a switch, colour dots and the note “Lower contrast”. Sets the attribute and remembers the choice with `storageKey`.
- Contrast: the soft colours are below the 3:1 for graphics (WCAG): light from 2.3:1 on `bg` (on `surface` from 2.7:1), dark from 3.3:1. Neighbours stay distinguishable with red-green deficiency (ΔE ≥ 13); the saturation is deliberately below the lower limit that applies to the default set.
- Rule: the app never turns the soft palette on itself and never mixes both sets in one view (brand book, charts).

## 2.6.0 – 16 November 2026

Polish from “FinTrack – Reviewed”. Existing apps keep running; Segmented, row texts and sidebar counters look different.

- Changed: `Segmented` – the selected item sits on `accent-tint` with text in `ink` (bold) instead of an inverted `ink` fill; the `outline` border stays so that the contrast holds 3:1. A deliberate difference from `Chip` and `Calendar`, which keep selecting inverted.
- Changed: `ListRow` – the title sits on one line with an ellipsis, the subtitle takes at most two lines and is no longer split inside a word (`hyphens: manual`). The long-texts rule in the brand book is rewritten accordingly.
- Changed: `Sidebar` – the counter is an accent capsule as on the tab and the `IconButton` (previously without colour).
- Changed: density `compact` and `auto` – list rows have `space-2` top and bottom.
- New: icons `trending-up` and `banknote` (now 54 icons, also as SVG under assets).
- Rule: if any screen of the app has two header actions, a single action also sits in an `IconGroup` so that all headers look the same (IconGroup description).

## 2.5.0 – 13 November 2026

From the FinTrack prototype. Existing apps keep running; amounts look different.

- Changed: `numeral` (key figures, amounts, timers) is set in Geist instead of Geist Mono: weight 650 instead of 500, letter spacing −0.8px, tabular figures stay (`font-variant-numeric: tabular-nums`). The monospace font looked spread out for large amounts with dot and comma. Affects `Stat` and all apps that use `numeral`; Geist Mono stays in the system for code.
- Changed: `ProgressRing shape="half"` places the content at the bottom of the arc, flush with the arc ends, instead of centred in height.

## 2.4.0 – 13 November 2026

From the FinTrack prototype. Existing apps keep running unchanged; the half ring is optional.

- New: `ProgressRing shape="half"` – half ring. `size` is the width, the height results from radius plus stroke width; the arc runs from the left over the top to the right, the content (`children`, e.g. a large icon or the number) sits centred in the arc. The value also appears as text next to it or below.
- New: preview and description of the half ring under ProgressRing.

## 2.3.2 – 13 November 2026

- Fixed: the counter on an `IconButton` sits above the glass light rim. Previously the light edge of the button visibly ran over the number.

## 2.3.1 – 13 November 2026

- Corrected: `NavBar floating` applies only to sub-pages (`mode="inline"`). The variant for tab roots described in 2.3.0 (large title with a floating action chip) is dropped; tab roots keep the large title with actions at title height and switch to the compact bar on scroll. With `mode="large"` `floating` has no effect.
- Corrected: brand book, NavBar description and preview match this.

## 2.3.0 – 13 November 2026

From the FinTrack prototype. Existing apps keep running unchanged; the new header is optional.

- New: `NavBar floating` – header without a bar. On sub-pages (`mode="inline"`) back (icon button), title (chip of `glass-thin`, centred, truncated when space is short) and actions float as three glass chips on the content. On tab roots (`mode="large"`) the large title stays text; only the actions float as a chip above it, at title height, and stay at the top while scrolling. There is no title chip there.
- New: rule in the brand book (typography, desktop): header actions are icons with a `Tooltip`, not text buttons; the title never sits as a chip on a tab root.
- New: preview of both variants under NavBar.

## 2.2.1 – 13 November 2026

- Fixed: after two overlapping overlays (one sheet closes, the next opens, e.g. “Goal reached” after a deposit) the page stayed locked and could no longer scroll. The scroll lock now counts open overlays and releases the page only when the last one is closed.

## 2.2.0 – 13 November 2026

From the FinTrack prototype. Existing apps keep running; `size="sm"` on `IconButton` is deprecated.

- New: `IconGroup` – up to two icon buttons in one glass capsule (e.g. notifications + create in the NavBar); `IconButton variant="plain"` for the icons inside.
- New: counters – `badge` and `badgeLabel` on `IconButton` and on `TabBar` entries (as in the sidebar). A number, never just a dot; the count is in the `aria-label`.
- New: `StatGroup` – a row of key figures whose tiles grow with the value and move to the next line when space is short.
- New: section “Forms” in the brand book (field group spacing, recommendation on the hint line).
- Changed: field labels semibold in `ink` instead of `ink-muted` – distinguishable from hint and error.
- Changed: icon buttons have one size; `size="sm"` renders like the default size, the close X in the sheet is as large as all others.
- Changed: icon `more` with clearly visible dots (circles instead of zero-length lines), also as SVG under assets.
- Changed: `NavBar` with a large title and no `leading` puts the actions at title height. From 840px the compact bar is a floating glass capsule, the large title has no glass surface.
- Changed: `Stat` values no longer wrap.
- Changed: `Pane.toast()` shows the toast with a short delay; while a sheet is open on the phone it appears at the top.
- Fixed: opened selection lists (`Select`) in dark mode with dark entries and light text.

## 2.1.0 – 12 November 2026

- New: `Artwork` – an abstract placeholder image of shapes in the system colours, six motifs, always the same for each entry thanks to `seed`.
- New: `MediaTile` shows `media` if the photo under `src` does not load.

## 2.0.0 – 12 November 2026

- Removed: the accent colour is no longer customisable. The section “Accent colours” and the token `accent-ink` are dropped; `accent` applies everywhere again. The design is fixed.
- New: data colours `data-1` to `data-6` and `data-muted`, section “Charts” in the brand book.
- New: `LineChart`, `BarChart`, `ShareBar`, `Sparkline`, `Calendar`, `Timeline`, `Carousel`.

## 1.4.0 – 12 November 2026

- New: desktop rules in the brand book. `Sidebar` as navigation from 840px, `AppShell` switches between `Sidebar` and `TabBar`, `SplitView` for list and detail.
- New: `Table`, `Pagination`, `Tabs`, `Breadcrumb`, `Tooltip`.
- New: compact density for mouse and trackpad via `data-density="auto"` or `"compact"`.
- New: tokens `breakpoint-xl`, `size-sidebar`, `size-sidebar-rail`, `size-page-max`. `Menu` takes a pointer position as `anchor` and shows `shortcut`.
- Changed: a presented `Sheet` is a centred window from 840px.

## 1.3.0 – 12 November 2026

- New: `accent-ink` separates the brand colour as text and line from `accent` as a fill. Section “Accent colours” with rules and four checked colour sets.
- New: `Sheet`, `Dialog` and `Menu` present themselves with `open` (scrim, motion, swipe to close, positioning). `Toaster` and `Pane.toast()` show toasts with timing.
- New: `Select`, `DateField`, `Slider`, `Stepper`, `ProgressBar`, `ProgressRing`, `Avatar`, `AvatarGroup`, `Banner`, `Accordion`, `PageDots`, `Rating`, `ActionBar`, `Stat`, `MediaTile`.
- New: size tokens `size-avatar-sm`, `-md`, `-lg`.
- Changed: text buttons, active tab, radio, spinner and focus ring use `accent-ink`. By default this looks the same; whoever overrode `accent` sets `accent-ink` too.
- Changed: the focus ring of list rows sits inside so that the group does not cut it off.
- Changed: `Select` calls `onChange` with the value, not with the event.

## 1.2.0 – 12 November 2026

- New: `Toast`, `Dialog`, `Menu`, `Spinner`, `Skeleton`, `EmptyState`, `Checkbox`, `RadioGroup`, `TextArea`; `Button` with `loading`.
- New: 52 icons, also as SVG files; a dedicated icon for errors.
- New: Geist and Geist Mono ship with the system, no fetching from Google Fonts.
- New: tokens `hover`, `breakpoint-*`, `layer-*`, `size-*-max`; rules for long texts, feedback, larger screens, layers, pointer devices.
- Changed: the active tab sits on `accent-tint` instead of `accent-soft`. Labels of buttons, tabs, chips and segments sit in an element of their own and are truncated.
- Changed: `Sheet` manages focus (moves in, Tab stays inside, Escape closes).

## 1.1.0 – 12 November 2026

- New: token `outline` for borders of controls, `opacity-disabled`, `size-navbar`; `material` for `NavBar` and `TabBar`.
- Changed: glass denser in dark mode, `glass-thick` at 0.90; a table of what may sit on which glass.
- Changed: `Segmented` selects inverted and is a radio group; `Switch` off with a border; `TabBar` is a navigation; `ListRow` keeps its button role.
- New: “Reduce motion”, “Reduce transparency”, blur fallback, `--pn-text-scale`, 44px hit areas.

## 1.0.0 – 10 November 2026

- First design system: subtle glass for mobile apps, 16 components.
