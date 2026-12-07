# 10 Quality requirements

## Quality tree

| Quality goal | Scenario | Measure |
|---|---|---|
| Accessibility | A keyboard user operates every component without a mouse and always sees where the focus is. | Keyboard and focus tests per component; focus ring token ≥3:1. |
| Accessibility | A screen reader announces name, role and state of every control. | ARIA tests per component; axe without violations on every story in CI. |
| Accessibility | Text stays readable in light and dark and in every accent. | Contrast test over the defined token pairs (WCAG AA). |
| Consistency | A component looks like the specification in light/dark, `de`/`en` and all accents. | Visual regression tests (at most 100 differing pixels, colour threshold 0.05) in a pinned Linux image; conformance check in every UI PR. |
| Consistency | A token value changes. | `tokens.css` is regenerated; CI fails if the committed file differs. |
| i18n | The user switches from German to English. | All built-in texts and formats switch without reload (unit tests in both languages). |
| Bundle size | An app uses only `PnButton` and `PnIcon`. | Standalone components and `sideEffects: false` keep other components out of the bundle. |
| Maintainability | A dependency gets a new version. | Dependabot PR after 7 days; CI proves lint, tests, build, visual tests. |
