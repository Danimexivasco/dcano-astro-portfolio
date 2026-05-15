---
description: Generate a conventional commit message from the current git diff. Does NOT commit — only outputs the message.
---

Analyze the current git diff and generate a Conventional Commits message. Do NOT run `git commit` or stage/modify any files.

## Steps

1. Check what is staged vs unstaged:
   - Run `git status --porcelain`
   - Run `git diff --staged` to see staged changes
   - Run `git diff` to see unstaged changes
   - If nothing is staged, use the unstaged diff and note this to the user

2. Analyze the diff to determine:
   - **Type**: feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert
   - **Scope** (optional): the area/module affected (e.g. component name, feature)
   - **Description**: present-tense imperative summary, under 72 chars
   - **Body** (optional): explain *why* the change was made, not *what* (wrap at 72 chars)
   - **Footer** (optional): BREAKING CHANGE, Closes #…, Refs #…

3. Output the commit message in a fenced code block so the user can copy it.

## Conventional Commit Format

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Commit Types

| Type | Purpose |
|------|---------|
| feat | New feature |
| fix | Bug fix |
| docs | Documentation only |
| style | Formatting/style (no logic change) |
| refactor | Code refactor (no feature/fix) |
| perf | Performance improvement |
| test | Add/update tests |
| build | Build system/dependencies |
| ci | CI/config changes |
| chore | Maintenance/misc |
| revert | Revert commit |

### Breaking Changes

Use `!` after type/scope and/or a `BREAKING CHANGE:` footer:

```
feat!: remove deprecated endpoint

BREAKING CHANGE: endpoint no longer available
```

## Rules

- One logical change per commit message
- Present tense, imperative mood ("add" not "added", "fix" not "fixes")
- Description under 72 characters
- Never suggest committing secrets (.env, credentials, private keys)
- If the diff covers multiple unrelated changes, suggest splitting into separate commits
- If there are breaking changes, use `!` after type/scope AND a `BREAKING CHANGE:` footer
- Reference issues when applicable: Closes #123, Refs #456

## Output Format

Present the message like this:

**Suggested commit message:**

```git-commit
<type>[scope]: <description>

[body]

[footer]
```

If the diff contains unrelated changes, suggest how to group them into separate commits.
