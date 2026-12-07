# 0007 – D2 with TALA, pinned binary verified by checksum

- Status: accepted
- Date: 2026-12-01
- Deciders: the owner (@manni2805)

## Context and problem statement

Architecture docs need diagrams that are versioned as text, reviewable in pull requests, look consistent and match the Pane brand. Rendered SVGs must not drift from their sources. Which tool do we use, and how is it installed reproducibly?

## Considered options

1. Mermaid (rendered by GitHub)
2. PlantUML
3. D2 with the TALA layout engine, open source and bundled since D2 0.9.0

## Decision outcome

Chosen option: "D2 with TALA", because D2 offers a shared style file, classes, themes and custom fonts (Geist), and TALA produces clean layouts for architecture diagrams.

- Version: D2 **0.10.1** (pinned in `tools/d2.lock.json` with the SHA-256 of every release asset from the release's `SHA256SUMS`).
- `tools/d2.mjs` downloads the asset for the current platform into `.tools/`, verifies the checksum and only then extracts it. No global installation; Windows and Linux CI use the same version.
- `pnpm docs:diagrams` renders every `docs/diagrams/**/*.d2` with `--layout=tala`, a fixed seed and the Geist fonts from the pinned `geist` package; `pnpm docs:diagrams:check` re-renders into a temporary folder and fails on differences (CI job "Diagrams up to date").
- `docs/diagrams/_style.d2` holds theme, colours (Pane tokens), and classes; diagrams only import it.
- Updating D2: change version and all checksums in the lock file together, re-render all diagrams, commit the SVGs in the same pull request.

### Consequences

- Good: diagrams as code with a consistent look; drift is impossible to merge.
- Good: no manual tool installation for contributors.
- Bad: SVGs must be committed; a D2 update re-renders every diagram.
- Bad: GitHub does not render `.d2` itself; readers use the SVG.
