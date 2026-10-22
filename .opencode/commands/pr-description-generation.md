---
description: Generate a PR description following the repo's pull request template. Does NOT create the PR — only outputs the description.
---

Generate a PR description based on the current branch's changes, following the template at `.github/PULL_REQUEST_TEMPLATE.md`. Do NOT run `gh pr create` or any command that creates/modifies a PR.

## Steps

1. Inspect the changes:
   - Run `git branch --show-current` to get the branch name
   - Detect the base branch: use `development` if it exists, otherwise `main`
   - Run `git status --porcelain`
   - Run `git log <base>..HEAD --oneline` for the commit history
   - Run `git diff <base>...HEAD --stat` for a change summary
   - Run `git diff <base>...HEAD` for the full diff (or key excerpts if very large)

2. Analyze the changes to determine:
   - **Type**: feat, fix, refactor, docs, test, chore/ci — pick the best match
   - **Summary**: what this PR does, in 1–3 sentences
   - **Problem**: the bug, issue, or need that motivated the change
   - **Solution**: how the change addresses it (key files/approach)
   - **Verification & Quality**: what was verified — commands run (`pnpm check`, `pnpm test:unit`), tests added/updated, whether changes are breaking

3. Output the filled-in template in a fenced markdown code block so the user can copy it.

## Rules

- Pick exactly one Type and mark it with `[x]` instead of `[ ]`
- The PR title must follow Conventional Commits: `<type>: <description>` (mirroring the selected Type)
- Keep each section concise; no filler or restating the template instructions
- If the diff mixes unrelated changes, note it and suggest splitting
- Mention breaking changes explicitly in Summary and Verification
- If a commit references an issue (`Closes #…`), include it
- Do not invent details — if something is unclear from the diff, ask the user

## Output Format

Present the description like this:

**Suggested PR title:**

```
<type>: <short description>
```

**PR description:**

```markdown

## Summary

<1–3 sentences>

## Problem

<what issue/need this addresses>

## Solution

<how this PR solves it>

## Verification & Quality

- [ ] `pnpm check` passes (Biome)
- [ ] `pnpm test:unit` passes
- [ ] Tests added/updated if needed
- [ ] No breaking changes (or documented in Summary)
```
