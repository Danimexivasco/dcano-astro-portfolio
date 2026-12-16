---
name: pr-review
description: Run comprehensive code review on the current PR comparing against develop branch
icon: 🔍
tags: [review, pr, quality, security]
trigger: pr-review
---

# PR Review Command

## Overview
This command performs a comprehensive code review on all changes in the current branch compared to the develop branch.

## Usage
```
/pr-review
```

## Git Commands

### 1. Get Current Branch
```bash
git branch --show-current
```
Returns the name of the current branch (e.g., `feature/xyz`).

### 2. Compare Against Develop
```bash
git diff develop...HEAD --stat
```
Shows summary of all changed files compared to develop.

### 3. Get Full Diff
```bash
git diff develop...HEAD
```
Returns complete diff of all changes (additions + deletions).

### 4. Get List of Changed Files
```bash
git diff develop...HEAD --name-only
```
Returns list of modified files (one per line).

### 5. Get Changed Files with Status
```bash
git diff develop...HEAD --name-status
```
Returns file list with status (M=Modified, A=Added, D=Deleted).

### 6. Get Commit Log Against Develop
```bash
git log develop..HEAD --oneline
```
Shows commits made in current branch since diverging from develop.

## What It Does

### 1. Detect Branch & Compare
- Identifies the current branch: `git branch --show-current`
- Compares ALL changes against `develop` branch
- Captures all modified, added, and deleted files

### 2. Code Quality Review
- Logic correctness and edge cases
- Security vulnerabilities
- Test coverage
- Maintainability and patterns

### 3. Feedback Prioritization

| Level | Icon | Meaning | Action |
|-------|------|---------|--------|
| Blocker | 🔴 | Bug/security/crash | Must fix before merge |
| Major | 🟡 | Logic issue/test gap | Should fix before merge |
| Minor | 🟢 | Style/naming | Nice to fix |
| Suggestion | 💡 | Alternative approach | Consider for future |

### 4. Review Checklist

**Logic**
- Does it work correctly?
- Edge cases handled?
- Error paths covered?

**Security**
- Input validation?
- Auth checks in place?
- Injection risks?

**Testability**
- Can this be tested?
- Is it tested?
- Edge cases covered?

**Maintainability**
- Clear naming?
- Single responsibility?
- DRY principles?

**Performance**
- O(n²) loops?
- N+1 queries?
- Memory concerns?

## Feedback Templates

### Blocker (Must Fix)
```markdown
🔴 **BLOCKER: [Title]**

[Description of the issue]

**Fix:**
```javascript
// suggested fix
```

**Why:** [Impact explanation]
```

### Major (Should Fix)
```markdown
🟡 **MAJOR: [Title]**

[Description of the issue]

**Suggestion:** [Proposed solution]
```

### Minor (Nice to Fix)
```markdown
🟢 **MINOR: [Title]**

[Suggestion for improvement]
```

### Suggestion (Consider)
```markdown
💡 **SUGGESTION: [Title]**

[Alternative approach to consider]
```

## Review Scope

- **No file limit** - Reviews all changes in the PR
- **Split by complexity** - Group related files together
- **Focus on substance** - Logic, security, tests over style

## Integration Notes

This command works with:
- Engram memory for past review patterns
- Security scanning agents
- Coverage analysis tools

## Example

### Command Execution
```
/pr-review
```

### Output Example

For branch `refactor/types-used-across-database` comparing against `develop`:

---

### PR Review: `refactor/types-used-across-database`

#### Summary

This is a significant refactoring introducing a Zod-schema-driven type system across the database layer.

The changes add new schemas for `Licitacion` and `Presentacion` entities and refactor existing types to use Zod as the single source of truth.

---

#### Changes Overview

| Category | Files | Description |
|---|---:|---|
| New Schemas | 3 | Added `licitacion.schema.ts`, `presentacion.schema.ts`, `insert-licitacion.schema.ts` |
| New Types | 6 | Domain types + Row types for `licitacion` and `presentacion` |
| Refactored Types | 48 | Migrated existing types to use `z.infer<typeof Schema>` pattern |
| Services | 15+ | Updated to import from `database-shapes` types |

#### Architecture Pattern

The refactoring establishes a consistent 3-layer type architecture:

```
Zod Schema → Domain Type → Row Type → Mapper → Service
```

**Example:**
- `licitacion.schema.ts` — Zod schema defining validation rules
- `licitacion.type.ts` — Domain type: `z.infer<typeof LicitacionSchema>`
- `licitacion-row.type.ts` — Maps schema fields to DB column names
- `map-licitacion-row-to-licitacion.ts` — Converts Row → Domain

---

### Findings

#### 🟢 Strengths

1. **Consistent pattern** — All 57 files follow the same structure
2. **Single source of truth** — Zod schemas drive both validation and typing
3. **Proper separation** — Row types isolate DB column naming from domain logic
4. **Good documentation** — JSDoc comments with `@author`, `@since` tags
5. **Type safety** — Using `z.infer` ensures schema and types stay in sync

#### 🟡 Minor Issues (Non-blocking)

1. **TODO not resolved** — `insert-usuario.schema.ts:10` still has a TODO
2. **Boolean conversion comments** — Several row types have TODOs about SQLite integer-to-boolean mapping

---

### Verdict

| Level | Count | Items |
|-------|-------|-------|
| 🔴 Blocker | 0 | — |
| 🟡 Major | 0 | — |
| 🟢 Minor | 2 | TODO comments in `insert-usuario.schema.ts`, boolean mapping |
| 💡 Suggestion | 2 | Add tests for new mappers, document boolean convention |

**Recommendation**: ✅ **Approve** — The refactoring is well-executed and follows consistent patterns.