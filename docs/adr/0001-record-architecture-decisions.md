# 0001 – Record architecture decisions

- Status: accepted
- Date: 2026-12-01
- Deciders: the owner (@manni2805)

## Context and problem statement

Pane is developed by its owner together with an AI agent (Claude Code). Sessions start without memory of earlier sessions, and later contributors will not know why the repository looks the way it does. How do we keep the reasons for decisions available?

## Considered options

1. Decisions only in commit messages and pull requests
2. Architecture decision records (ADRs) in the repository, MADR format
3. A wiki outside the repository

## Decision outcome

Chosen option: "ADRs in the repository (MADR)", because they are versioned with the code, reviewed in the same pull request as the change and readable by both people and agents.

### Consequences

- Good: decisions are discoverable from `docs/adr/` and from arc42 section 9.
- Good: a superseded decision stays visible with its successor.
- Bad: one more file per decision; the Definition of Done has to remind authors.
