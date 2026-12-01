---
name: feature-pr
description: Open a pull request from a feature branch into develop after review, with the filled PR template. Use when a feature branch is complete.
disable-model-invocation: true
---

# Feature pull request

Rules: CLAUDE.md rules 1, 3, 7, 9, 10 and the Definition of Done.

1. **Definition of Done.** On the feature branch, run every check that exists: `pnpm install --frozen-lockfile`, `pnpm check:pinning`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm tokens:check`, `pnpm docs:diagrams:check`, `pnpm build-storybook`, `pnpm test:visual`. All green.
2. **Docs and changelog.** Diátaxis pages, arc42 sections and ADRs touched by the change are updated; `CHANGELOG.md` → `Unreleased` has entries; changed diagrams are re-rendered.
3. **Review.** Run the `pr-reviewer` agent on the branch (`git log develop..HEAD`, `git diff develop...HEAD`). Fix its findings or explain why not.
4. **Conformance.** For UI changes run the `pane-conformance` skill.
5. **Draft the PR** in English, following `.github/pull_request_template.md`:
   - title in Conventional Commit form, e.g. `feat(button): add loading state`;
   - summary (why, what), linked issues;
   - the checklist with honest ticks; reviewer and conformance results;
   - "Breaking?" with migration notes if yes.
6. **Approval.** Show the owner (in German) the title, the body, the commit list and the diff statistics. Wait for their OK for the push and for creating the PR.
7. **Push and open:** `git push -u origin <branch>`, then `gh pr create --base develop --head <branch> --title "…" --body-file <file>`.
8. **Merge** only after green CI and the owner's OK: `gh pr merge <n> --merge` (merge commit; never `--squash` or `--rebase`).
