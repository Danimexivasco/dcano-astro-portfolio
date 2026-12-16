---
description: Generate an issue title + body following the repo's issue template from a described idea or problem. Does NOT create the issue — only outputs it.
---

Generate a GitHub issue title and body based on an idea or problem described by the user (or the command arguments), following the template at `.github/ISSUE_TEMPLATE.md`. Do NOT run `gh issue create` or any command that creates/modifies an issue.

## Steps

1. Understand the request:
   - Use the command arguments or the problem/idea described in the conversation
   - If the description is too vague or missing key details, ask the user focused questions before generating

2. Gather context (when relevant):
   - Search the codebase for the affected area (files, components, features mentioned)
   - Note the current behavior from the code if the issue is a bug
   - Do not modify any files — read-only exploration

3. Determine the issue type keyword (exactly one):
   - `feat:` / `feature:` new capability or request
   - `fix:` / `bug:` something broken or incorrect
   - `docs:` documentation only
   - `refactor:` restructuring without behavior change
   - `test:` test coverage or test-related work
   - `chore:` maintenance/misc

4. Fill in the template sections:
   - **Summary**: 1–3 sentences describing the issue
   - **Problem**: what is wrong or missing; for bugs include steps to reproduce and expected vs actual behavior
   - **Proposed Solution**: ideas or approach if known, otherwise leave as `N/A`
   - **Acceptance Criteria**: concrete, checkable outcomes that mean the issue is done
   - **Additional Context**: links, screenshots references, environment details if relevant, otherwise `N/A`

5. Output the title and body in fenced code blocks so the user can copy them.

## Rules

- The issue title MUST start with the type keyword + colon (e.g. `fix: theme toggle not persisting`) — this powers the auto-labeling workflow (`issue-auto-label-and-assignee.yaml`)
- One problem per issue — if the request mixes unrelated problems, suggest splitting into separate issues
- Keep each section concise; no filler or restating the template instructions
- Never invent details — if something is unclear from the description or codebase, ask the user instead of guessing
- Mark unused optional sections as `N/A` rather than leaving template comments in the output
- Do not include HTML comments (`<!-- ... -->`) in the output body

## Output Format

Present the issue like this:

**Suggested issue title:**

```
<type-keyword>: <short description>
```

**Issue body:**

```markdown
## Summary

<1–3 sentences>

## Problem

<what is wrong or missing; bugs: steps to reproduce, expected vs actual>

## Proposed Solution

<ideas/approach or N/A>

## Acceptance Criteria

- <checkable outcome 1>
- <checkable outcome 2>

## Additional Context

<details or N/A>
```

If the request covers unrelated problems, list each as a separate title/body pair with a note suggesting they be filed as separate issues.
