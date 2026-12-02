# Accessibility policy

## Target

Every Pane component meets **WCAG 2.2 level AA** in light and dark, in all four accents, in German and English, at 320px width and with text scaling. Where the brand book sets a stricter rule (for example 4.5:1 for every text colour on glass), the stricter rule applies.

Documented exception: the soft chart palette (`data-palette="soft"`) is below 3:1 for graphics; it is opt-in by the user only and shows a "Lower contrast" note.

## How it is checked

| Check | When | Tool |
|---|---|---|
| Contrast of the token pairs in `projects/pane/styles/tokens.contrast.json` (text 4.5:1; borders, focus and data colours 3:1; light and dark, all four accents) | every change to `tokens.json` | unit test in CI (`tools/tokens/contrast.spec.mjs`) |
| Keyboard, focus and ARIA behaviour | written before each component | Vitest unit tests |
| Automated rules (axe, WCAG 2.2 AA) on every story, light and dark | every pull request | `e2e/storybook.spec.ts` (Playwright + axe-core) in CI; violations fail the build. The Storybook a11y addon shows the same rules while developing |
| Visual states (focus ring, disabled, error) | every pull request with UI changes | Storybook and screenshot tests |
| Manual check: keyboard only, screen reader (VoiceOver iOS/macOS, TalkBack or NVDA), 200 % zoom, reduced motion | new components and before each major release | checklist in the pull request |

## Reporting

Accessibility problems are bugs. Report them with the bug template; they are fixed with priority and get a regression test.
