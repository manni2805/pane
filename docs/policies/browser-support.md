# Browser support policy

Pane targets the browsers in which the apps run as websites and installed PWAs.

| Browser | Supported versions |
|---|---|
| Chrome / Edge (desktop and Android) | last 2 major versions |
| Firefox (desktop) | last 2 major versions and the current ESR |
| Safari (macOS) | last 2 major versions |
| Safari on iOS / iPadOS | last 2 major versions |
| Android WebView (Chromium) | last 2 major versions |

- This matches the browsers Angular 22 supports.
- **Glass fallback:** without `backdrop-filter` support (for example old Android WebViews) glass falls back to the opaque `glass-thick` look without blur, which stays readable.
- Not supported: Internet Explorer, legacy Edge, browsers without CSS custom properties.
- Reducing the supported browsers is a breaking change ([versioning policy](versioning-and-deprecation.md)).
- Visual regression tests run in Chromium; other engines are checked manually before a major release.
