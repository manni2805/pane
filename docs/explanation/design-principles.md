# Design principles

Pane is "calm glass for mobile apps": it takes the idea of floating, translucent control layers above the content and turns it down – little transparency, clear edges, one accent colour at a time. The brand book holds the exact rules; these principles explain why they exist.

1. **Content first.** Everything that is read sits on opaque surfaces (`bg`, `surface`). Glass is for controls that float above content – bars, toolbars, small buttons over media – never for reading.
2. **One accent, used sparingly.** The accent marks what matters: the primary action, the active state, progress, focus. At most one primary action per screen. The user may choose the accent; apps may not bring their own.
3. **The same everywhere.** Apps differ through content, names and images – not through colours, tokens or custom components. This keeps the collection of apps recognisable and lets people transfer what they learned.
4. **Accessible by default.** Contrast, focus, touch targets, keyboard use and reduced motion are part of the components, not a task left to each app.
5. **Calm motion.** Springs and slides where they explain a change; crossfades only when the user asks for reduced motion.
6. **Two languages, one system.** German and English are equal; numbers and dates follow the language; user content is never translated.
7. **Self-hostable and private.** No fonts or assets from third-party servers; everything ships with the package.
