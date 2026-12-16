---
name: ci-pipeline
description: Understand and modify this repo's GitHub Actions CI and dependency security policy. Use when editing .github/workflows or pnpm-workspace.yaml overrides/auditConfig, or debugging CI failures.
---

# CI (GitHub Actions)

- Triggers: push to `main`, PRs to `main`/`development`.
- Job order: audit → install → build → unit tests → e2e tests. First job is `audit` (`pnpm audit --ignore-registry-errors`, lockfile-only, no install); every other job `needs: audit`, so a failing audit skips install/build/tests.
- Security policy lives in `pnpm-workspace.yaml`: `overrides` pin exact patched versions of vulnerable transitive deps, `auditConfig.ignoreCves` documents the single unfixable CVE (braces, CVE-2026-93687) — keep both in sync with `pnpm audit` (must exit 0).
- PR titles must be conventional (enforced by `action-semantic-pull-request`).
- Releases only trigger when `github.repository_owner == github.actor`.
- Semantic Release on `main`: GitHub release + CHANGELOG only, no npm publish.
