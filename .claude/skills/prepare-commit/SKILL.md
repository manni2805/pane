---
name: prepare-commit
description: Prepare a Conventional Commit for the staged changes – message with body, file statistics and a short explanation – and check it before committing. Use before every commit.
---

# Prepare a commit

Rules: CLAUDE.md rules 2, 3, 6, 8 and 9.

1. **Check the branch.** Never commit on `main` or `develop`. `git branch --show-current`.
2. **Check the state is green.** Run the checks that exist for the touched area: `pnpm lint`, `pnpm test`, `pnpm build`, and if relevant `pnpm check:pinning`, `pnpm tokens:check`, `pnpm docs:diagrams:check`.
3. **Stage deliberately.** One concern per commit (rule 2): if the staged change mixes concerns or exceeds about 400 changed lines without the lockfile and generated files, split it – `git restore --staged` and stage piece by piece; only an indivisible change may be larger, and its body says why. Stage only files that belong to this change. Never stage `.env*`, keys, `.claude/settings.local.json` or build output. Show `git diff --cached --stat`.
4. **Write the message** in English to a file in the scratchpad:
   ```
   type(scope): imperative subject, lower case, no full stop, max 72 chars

   Why the change is needed (the problem or requirement).

   What changes, in a few lines or a short list.

   BREAKING CHANGE: what breaks and how to migrate   (only if breaking; also add "!" after the scope)

   Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>   (always, for commits written by Claude)
   ```
   - `type`: feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert.
   - `scope`: the component (kebab case) or area: `tokens`, `styles`, `icons`, `i18n`, `storybook`, `ci`, `deps`, `docs`, `claude`, `tools`, `release`.
   - Breaking for Pane: renamed/removed tokens, CSS classes, inputs, outputs or slots; changed defaults or markup. See `docs/policies/versioning-and-deprecation.md`.
5. **Validate** the message: `pnpm exec commitlint --edit <file>` (once commitlint is installed).
6. **Approval.** Unless an exception in CLAUDE.md rule 3 applies, show the owner (in German) the full message, the `--stat` output and a short explanation, then wait for their OK.
7. **Commit** with `git commit -F <file>` (never an inline multi-line `-m` on Windows PowerShell). Verify that the author email is the noreply address (`git log -1 --format=%ae`) and that the `Co-Authored-By` trailer is present.
