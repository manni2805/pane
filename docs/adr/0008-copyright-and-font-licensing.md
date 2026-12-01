# 0008 – Copyright "The Pane Authors" and Geist under OFL

- Status: accepted
- Date: 2026-12-01
- Deciders: the owner (@manni2805)

## Context and problem statement

Pane is licensed under Apache-2.0 and will move to a GitHub organisation later. The brand book ships the Geist typefaces with the system instead of loading them from Google Fonts. Who is named as copyright holder, and how are the fonts licensed?

## Considered options

1. Copyright holder: the owner's account name
2. Copyright holder: "The Pane Authors" – all contributors as listed in the Git history

## Decision outcome

Chosen option: "The Pane Authors", because contributors keep the copyright of their contributions (no CLA; Apache-2.0 section 5 makes contributions available under the same license), the statement stays correct with every new contributor and survives the move to an organisation without changes.

Fonts: Geist and Geist Mono (© 2023 Vercel, in collaboration with basement.studio) are licensed under the SIL Open Font License 1.1, which allows bundling them with software as long as the copyright notice and license text are included and the fonts are not sold by themselves.

- `NOTICE` names "The Pane Authors" and the Geist attribution.
- The OFL text is shipped in `LICENSES/OFL-1.1.txt` and listed in `THIRD_PARTY_NOTICES.md`.
- The package license field is `Apache-2.0 AND OFL-1.1`.
- Bank logos are never part of the repository.

### Consequences

- Good: the license situation is correct and stable over time.
- Bad: "The Pane Authors" is a collective name; who belongs to it is answered by the Git history.
