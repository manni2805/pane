# Tokens

All design tokens of Pane 3.19.0. The source is [`projects/pane/styles/tokens.json`](../../projects/pane/styles/tokens.json); the CSS variables in `tokens.css` are generated from it with `pnpm tokens:build` (`--<name>`). Use the variables, never the raw values. The contrast pairs the brand book requires are listed in [`tokens.contrast.json`](../../projects/pane/styles/tokens.contrast.json) and checked by a unit test.

## Colour

Themes: Light, Dark. Accents switch with `data-accent` (see [accent colour](../how-to/accent-colour.md)).

| Token | Light | Dark | Usage |
|---|---|---|---|
| `bg` | `#eef1f4` | `#0b0d10` | Page background of every app view. Sits beneath everything; glass shows it through, muted. |
| `surface` | `#ffffff` | `#16191e` | Opaque cards and list groups in the content area. Everything that is read sits on `surface` or `bg`, not on glass. |
| `surface-2` | `#f6f8fa` | `#1d2127` | Input fields, segmented track and pressed rows on `surface`. |
| `glass-thin` | `rgba(255,255,255,0.55)` | `rgba(30,34,40,0.72)` | Fill for small floating controls over media (IconButton on photos, chips over maps). Always with `blur-thin`. Only `ink` on top (icons, short labels): ≥4.5:1 over any background. |
| `glass-regular` | `rgba(255,255,255,0.72)` | `rgba(28,32,38,0.76)` | Default glass: navigation bar, tab bar, toolbars. Always with `blur-regular` and `saturate-glass`. `ink` ≥4.5:1 over any background; `ink-muted`, `accent` and `danger` only when app content on `bg` or `surface` lies beneath. |
| `glass-thick` | `rgba(255,255,255,0.90)` | `rgba(24,28,33,0.90)` | Sheets, menus, popovers and bars over full-bleed media – glass that carries longer content. Always with `blur-thick`. `ink`, `ink-muted`, `accent` and `danger` ≥4.5:1 over any background. |
| `glass-rim` | `rgba(255,255,255,0.75)` | `rgba(255,255,255,0.12)` | 1px inner edge at the top of every glass surface (light rim). Never as a text or fill colour. |
| `glass-edge` | `rgba(16,24,32,0.08)` | `rgba(0,0,0,0.45)` | 1px outer outline of every glass surface; separates it from the content below. |
| `separator` | `rgba(16,22,28,0.10)` | `rgba(255,255,255,0.10)` | Hairlines between list rows and under the compact NavBar, empty track of progress bars and rings. Separators only, never control borders (use `outline` for those). |
| `outline` | `#737e89` | `#75808b` | Borders of controls whose fill barely stands out from the background: input fields, segmented track, switch (off), checkbox, radio, stepper, slider track, sheet grabber. ≥3:1 on `bg`, `surface` and `surface-2`. Never for text. |
| `ink` | `#10161c` | `#eef2f5` | Primary text and icons on `bg`, `surface`, `surface-2`, all glass levels and `accent-tint`. |
| `ink-muted` | `#4d5863` | `#a3adb7` | Secondary text (subtitles, metadata, inactive tab labels) on `bg`, `surface`, `surface-2` and `glass-thick`; on `glass-regular` only over app content. Not on `glass-thin` or `accent-tint`. |
| `ink-subtle` | `#5f6a75` | `#8a949e` | Placeholders, timestamps, disclosure chevrons. Only on `bg`, `surface` and `surface-2` (≥4.5:1); on glass only over app content, not on `accent-tint`. |
| `accent` | `#0b6b70` | `#5ccfc8` | The accent colour. Petrol by default; via `data-accent` on the document the person chooses blue, violet or berry (`accent-blue`, `accent-violet`, `accent-berry` then replace `accent`). As a fill: primary action (`filled`), FAB, switch on, checkbox on – always with `on-accent` on top. As text, icon, line or bar: links, `plain` and `tinted` buttons, active tab, radio, progress, slider. ≥4.5:1 on `bg`, `surface`, `surface-2`, `accent-tint` and `glass-thick`. |
| `on-accent` | `#ffffff` | `#04201f` | Text and icons on `accent` fills. Dark in dark mode, because `accent` is light there. |
| `accent-soft` | `rgba(11,107,112,0.12)` | `rgba(92,207,200,0.16)` | Soft background in content: `tinted` button, accent badge. Text on it in `accent` or `ink`. Only on `bg` and `surface`, not on glass. |
| `accent-tint` | `#cfe6e4` | `#1f4a48` | Opaque accent surface: active tab, selected list row, avatars, illustration areas, empty states. Text on it in `ink` or `accent` (both ≥4.5:1), never `ink-muted` or `ink-subtle`. |
| `accent-petrol` | `#0b6b70` | `#5ccfc8` | Petrol as a fixed colour for display, e.g. the colour dot in `AppearanceSettings`. Equals `accent` while `data-accent` is not set and stays unchanged for every accent. Never in content instead of `accent`. |
| `accent-blue` | `#0159d6` | `#78aafb` | Blue accent: replaces `accent` while `data-accent="blue"` is set. Same rules as `accent` (≥4.5:1 on `bg`, `surface`, `surface-2`, `accent-tint-blue` and `glass-thick`). Also the colour dot in `AppearanceSettings`. |
| `accent-violet` | `#6d3fda` | `#ad9dfc` | Violet accent: replaces `accent` while `data-accent="violet"` is set. Same rules as `accent` (≥4.5:1 on `bg`, `surface`, `surface-2`, `accent-tint-violet` and `glass-thick`). Also the colour dot in `AppearanceSettings`. |
| `accent-berry` | `#b50084` | `#fe7ccb` | Berry accent: replaces `accent` while `data-accent="berry"` is set. Same rules as `accent` (≥4.5:1 on `bg`, `surface`, `surface-2`, `accent-tint-berry` and `glass-thick`). Also the colour dot in `AppearanceSettings`. |
| `on-accent-blue` | `#ffffff` | `#08152c` | Text and icons on `accent-blue` fills: replaces `on-accent` for the blue accent. |
| `on-accent-violet` | `#ffffff` | `#16112b` | Text and icons on `accent-violet` fills: replaces `on-accent` for the violet accent. |
| `on-accent-berry` | `#ffffff` | `#250b1b` | Text and icons on `accent-berry` fills: replaces `on-accent` for the berry accent. |
| `accent-soft-blue` | `rgba(1,89,214,0.12)` | `rgba(120,170,251,0.16)` | Soft background for the blue accent: replaces `accent-soft`. |
| `accent-soft-violet` | `rgba(109,63,218,0.12)` | `rgba(173,157,252,0.16)` | Soft background for the violet accent: replaces `accent-soft`. |
| `accent-soft-berry` | `rgba(181,0,132,0.12)` | `rgba(254,124,203,0.16)` | Soft background for the berry accent: replaces `accent-soft`. |
| `accent-tint-blue` | `#dbe9ff` | `#2d3b52` | Opaque accent surface for the blue accent: replaces `accent-tint`. Text on it in `ink` or `accent` (≥4.5:1). |
| `accent-tint-violet` | `#e7e4fe` | `#3a3751` | Opaque accent surface for the violet accent: replaces `accent-tint`. Text on it in `ink` or `accent` (≥4.5:1). |
| `accent-tint-berry` | `#fadfed` | `#4c3140` | Opaque accent surface for the berry accent: replaces `accent-tint`. Text on it in `ink` or `accent` (≥4.5:1). |
| `success` | `#1d7444` | `#5fd18f` | Success as text/icon on `bg`, `surface`, `glass-thick`. Always with an icon or word, never colour alone. |
| `warning` | `#8f5400` | `#f2b45a` | Warning as text/icon on `bg`, `surface`, `glass-thick`. Always with an icon or word. |
| `danger` | `#bb3127` | `#ff8a7a` | Errors and destructive actions (text, icon, destructive button text) on `bg`, `surface`, `glass-thick`. |
| `focus` | `{accent}` | `{accent}` | Focus ring: 2px solid, 2px offset. ≥3:1 on all surfaces in both themes. |
| `scrim` | `rgba(8,12,16,0.32)` | `rgba(0,0,0,0.55)` | Dimming behind sheets and dialogs. |
| `hover` | `rgba(16,22,28,0.04)` | `rgba(255,255,255,0.06)` | Overlay for hover on pointer devices (mouse, trackpad) and for pressed menu items. Sits on top of the control’s fill, never as a fill of its own. Not on controls with `accent` or `danger` text on a tinted fill or glass (`tinted`, `destructive`, active tab). |
| `data-1` | `{data-teal}` | `{data-teal}` | Data colour 1 (teal; with `data-accent` blue, violet or berry the colour in the accent’s hue): the only series of a chart or the first of several. The order of colours 1 to 6 changes with `data-accent`, the values do not (see README). Only for chart marks (≥3:1 on `surface` and `bg`), never for text or controls. |
| `data-2` | `{data-orange}` | `{data-orange}` | Data colour 2 (orange): second series. |
| `data-3` | `{data-violet}` | `{data-violet}` | Data colour 3 (violet): third series. Up to here all three are reliably distinguishable side by side, even in scatter plots and small charts. |
| `data-4` | `{data-magenta}` | `{data-magenta}` | Data colour 4 (magenta): fourth series. |
| `data-5` | `{data-blue}` | `{data-blue}` | Data colour 5 (blue): fifth series. Never directly next to `data-3` – the order keeps them apart. |
| `data-6` | `{data-gold}` | `{data-gold}` | Data colour 6 (gold): sixth and last series. Beyond that, “Other” in `data-muted`. |
| `data-soft-1` | `#3caeb4` | `#459fa4` | Soft data colour 1 (teal, in the accent’s hue): replaces `data-1` while `data-palette="soft"` is set. User opt-in, never the default. Only for chart marks: light ≥2.3:1 on `bg` and ≥2.7:1 on `surface`, dark ≥3.3:1 – below the 3:1 for graphics, so always with a legend and a table. Never for text or controls. |
| `data-soft-2` | `#b1724d` | `#965f40` | Soft data colour 2 (brick): replaces `data-2` in the soft set. |
| `data-soft-3` | `#9a91d5` | `#948cc6` | Soft data colour 3 (lilac): replaces `data-3` in the soft set. |
| `data-soft-4` | `#a8607d` | `#965971` | Soft data colour 4 (dusty rose): replaces `data-4` in the soft set. |
| `data-soft-5` | `#709fd5` | `#6f98c9` | Soft data colour 5 (dove blue): replaces `data-5` in the soft set. |
| `data-soft-6` | `#a58510` | `#9f7e1f` | Soft data colour 6 (ochre): replaces `data-6` in the soft set. |
| `data-teal` | `#0e9494` | `#2aa5a5` | Raw teal of the default data colours. `data-1` to `data-6` refer to these; `data-accent` changes only the order, never the colour values. Do not use directly in charts – go through `data-1` to `data-6`. |
| `data-orange` | `#d4622a` | `#dd6f33` | Raw orange of the default data colours (see `data-teal`). |
| `data-violet` | `#7a5fd6` | `#957ee5` | Raw violet of the default data colours (see `data-teal`). |
| `data-magenta` | `#c2457e` | `#cf5d93` | Raw magenta of the default data colours (see `data-teal`). |
| `data-blue` | `#2f7fd6` | `#4a90e2` | Raw blue of the default data colours (see `data-teal`). |
| `data-gold` | `#9a7b00` | `#aa8c10` | Raw gold of the default data colours (see `data-teal`). |
| `data-muted` | `{outline}` | `{outline}` | De-emphasised data series: all series except the highlighted one, “Other”, comparison values. |

## Typography

Families: `sans`: "Geist", -apple-system, "SF Pro Text", "Roboto Flex", system-ui, sans-serif; `mono`: "Geist Mono", ui-monospace, "SF Mono", monospace.

| Style | Size | Line height | Weight |
|---|---|---|---|
| `large-title` | 34px | 40px | 700 |
| `title-1` | 28px | 34px | 700 |
| `title-2` | 22px | 28px | 600 |
| `title-3` | 20px | 25px | 600 |
| `headline` | 17px | 22px | 600 |
| `body` | 17px | 24px | 400 |
| `callout` | 16px | 22px | 400 |
| `subhead` | 15px | 20px | 400 |
| `footnote` | 13px | 18px | 400 |
| `caption` | 11px | 14px | 500 |
| `numeral` | 28px | 32px | 650 |

The styles of the `Numerals` group (`numeral`) also set `font-variant-numeric: tabular-nums`, so that figures line up in columns (brand book, Typography). The `numeral` usage text says so, but `tokens.json` has no field for it; the generator derives it from the group name, and a unit test checks that `.t-numeral` keeps tabular figures.

## Spacing

| Token | Value | Usage |
|---|---|---|
| `space-1` | `4px` | Icon-to-label gap in compact controls. |
| `space-2` | `8px` | Gap between chips, between title and subtitle. |
| `space-3` | `12px` | Vertical padding in list rows, gap between buttons. |
| `space-4` | `16px` | Page margin (gutter) on phones, card padding, horizontal row padding. |
| `space-5` | `20px` | Page margin on large phones/tablets, sheet padding. |
| `space-6` | `24px` | Gap between list groups and sections. |
| `space-8` | `32px` | Space before large titles, empty states. |
| `space-10` | `40px` | Hero spacing, onboarding. |

## Radius

| Token | Value | Usage |
|---|---|---|
| `radius-xs` | `8px` | Badges, list icons, checkbox, small thumbnails. |
| `radius-sm` | `12px` | Input fields. |
| `radius-md` | `16px` | Cards, list groups. |
| `radius-lg` | `22px` | Large cards, media tiles, menus, toasts, sidebar. |
| `radius-xl` | `32px` | Sheets (top corners), tab bar capsule, dialogs. |
| `radius-pill` | `999px` | Buttons, chips, search field, IconButtons, switch, segmented. |

## Shadow

| Token | Value | Usage |
|---|---|---|
| `shadow-glass` | `{"light":"inset 0 1px 0 rgba(255,255,255,0.75), 0 1px 2px rgba(16,24,32,0.06), 0 8px 24px rgba(16,24,32,0.08)","dark":"inset 0 1px 0 rgba(255,255,255,0.12), 0 1px 2px rgba(0,0,0,0.40), 0 8px 24px rgba(0,0,0,0.35)"}` | Every glass surface that sits on content: NavBar, toolbar, glass buttons. |
| `shadow-float` | `{"light":"inset 0 1px 0 rgba(255,255,255,0.80), 0 2px 6px rgba(16,24,32,0.06), 0 16px 40px rgba(16,24,32,0.12)","dark":"inset 0 1px 0 rgba(255,255,255,0.14), 0 2px 6px rgba(0,0,0,0.45), 0 16px 40px rgba(0,0,0,0.50)"}` | Free-floating glass: tab bar capsule, sheets, menus, FAB. |
| `shadow-card` | `{"light":"0 1px 2px rgba(16,24,32,0.05), 0 2px 8px rgba(16,24,32,0.04)","dark":"0 1px 2px rgba(0,0,0,0.40)"}` | Opaque `surface` cards in the content. Deliberately barely visible. |

## Backdrop

Values for backdrop-filter. Glass = fill + blur + saturate + rim + edge + shadow.

| Token | Value | Usage |
|---|---|---|
| `blur-thin` | `12px` | With `glass-thin`. |
| `blur-regular` | `20px` | With `glass-regular`. |
| `blur-thick` | `32px` | With `glass-thick`. |
| `saturate-glass` | `1.6` | Saturation in the backdrop-filter so that colours under the glass stay vivid instead of grey. |

## Size

| Token | Value | Usage |
|---|---|---|
| `size-touch` | `44px` | Minimum touch target of every control. |
| `size-control-sm` | `32px` | Compact buttons, chips (touch target still 44px). |
| `size-control-md` | `44px` | Default button, IconButton, search field. |
| `size-control-lg` | `52px` | Primary action at the end of a screen, onboarding. |
| `size-tabbar` | `62px` | Height of the floating tab bar capsule. |
| `size-navbar` | `52px` | Height of the action row in the NavBar. |
| `size-content-max` | `640px` | Maximum width of the content column from `breakpoint-md`, centred. |
| `size-sheet-max` | `560px` | Maximum width of sheets and toasts on wide screens. |
| `size-dialog-max` | `320px` | Maximum width of a dialog. |
| `size-menu-max` | `280px` | Maximum width of a menu. |
| `size-avatar-sm` | `32px` | Avatar in dense lists and avatar groups. |
| `size-avatar-md` | `40px` | Default avatar in list rows and comments. |
| `size-avatar-lg` | `64px` | Avatar in the profile header. |
| `size-sidebar` | `264px` | Width of the expanded `Sidebar`. |
| `size-sidebar-rail` | `72px` | Width of the `Sidebar` as a narrow rail (icons only). |
| `size-page-max` | `1200px` | Maximum width of the content area on desktop, centred. |

## Opacity

| Token | Value | Usage |
|---|---|---|
| `opacity-disabled` | `0.4` | Disabled controls. No interaction. |

## Breakpoint

Widths at which the layout changes. Custom properties do not work in media queries – use the values directly there.

| Token | Value | Usage |
|---|---|---|
| `breakpoint-md` | `600px` | Large phones in landscape, small tablets: page margin `space-5`, content column at most `size-content-max`. |
| `breakpoint-lg` | `840px` | Tablets in landscape and desktop: two columns (list on the left, detail on the right); the `Sidebar` replaces the `TabBar`, first as a narrow rail. |
| `breakpoint-xl` | `1200px` | Desktop: the `Sidebar` expands and shows labels. |

## Layer

Stacking order (z-index). Components set their layer themselves.

| Token | Value | Usage |
|---|---|---|
| `layer-bar` | `10` | NavBar, TabBar, floating buttons above the content. |
| `layer-scrim` | `20` | `scrim` behind sheets and dialogs. |
| `layer-sheet` | `30` | Sheets. |
| `layer-menu` | `40` | Menus and popovers. |
| `layer-dialog` | `50` | Dialogs. |
| `layer-toast` | `60` | Toasts – above everything. |
