# 0010 – English in the repository

- Status: accepted
- Date: 2026-12-01
- Deciders: the owner (@manni2805)

## Context and problem statement

The owner works in German, the specification was translated to English in 3.17.1, and Pane is meant to be open source with outside contributors. Which language is used in the repository?

## Considered options

1. German throughout
2. English throughout, German only where it is product content

## Decision outcome

Chosen option: "English throughout", because it opens the project to contributors and matches the specification since 3.17.1.

- English: branch names, commit messages, tags, release notes, pull requests, issues, labels, code (identifiers, comments, tests, error messages), docs, changelog, agent files.
- German only as product content: the built-in `de` texts (`PN_TEXTS_DE`) and German test data for i18n.
- The owner and the agent talk German with each other; text that goes into the repository stays English.

### Consequences

- Good: one language for everything that is versioned.
- Bad: German product texts need care in reviews, because reviewers read them in a different context.
