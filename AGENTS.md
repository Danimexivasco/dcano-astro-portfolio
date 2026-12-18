# AGENTS.md

## Stack

- Astro 7 + Tailwind CSS v4 + MDX
- pnpm (locked at 10.28.0), Node 26 (>=26 <27)
- Biome for linting and formatting (not ESLint/Prettier)
- Vitest (happy-dom) for unit tests, Playwright for e2e
- Husky + lint-staged + commitlint (conventional commits)
- Semantic Release on `main` (no npm publish, just GitHub release + CHANGELOG)

## Commands

```sh
pnpm dev              # Dev server at localhost:4321
pnpm build            # Production build
pnpm preview          # Preview built site
pnpm test:unit        # Run unit tests (vitest run)
pnpm test:e2e         # Run e2e tests (starts server automatically)
pnpm test:e2e:podman  # Run e2e tests inside a Playwright container via Podman (Fedora workaround)
pnpm test:ci          # Unit + e2e sequentially
pnpm check            # Biome check (lint + format)
pnpm check:write      # Biome check with auto-fix
pnpm lint             # Biome lint only
pnpm format:check     # Biome format check
pnpm format:write     # Biome format with auto-fix
```

## Repo skills

Task-specific conventions live in `.agents/skills/` and load on demand:

- `i18n-content` — adding or editing localized pages and translations
- `e2e-testing` — running or writing Playwright e2e tests
- `ci-pipeline` — GitHub Actions pipeline and dependency security policy

## Code style

- Biome enforces: **tabs**, **double quotes**, Tailwind CSS directive support
- `*.astro` files: Biome relaxes `useConst`, `useImportType`, `noUnusedVariables`, `noUnusedImports`
- Pre-commit hook runs `biome check --write` on staged `*.{js,ts,jsx,tsx,astro,json,css}`
- Commits are conventional (`feat:`, `fix:`, `chore:`, …), enforced by commitlint — use the `commit-message` skill when drafting them

## Project structure

- `src/components/ui/` — reusable UI primitives (badge, button, link), each in its own folder with `types.ts`, `utils.ts`, and co-located tests
- `src/features/i18n/` — i18n system (see `i18n-content` skill)
- `src/features/theme/` — dark/light theme toggle
- `src/pages/` — MDX route files: `index.mdx` (default locale, no prefix), `es/*.mdx` (locale-prefixed), `_pages/` for extracted page components
- `src/content/` — content collections for repeated content (e.g. future projects; none yet)
- `src/layouts/BaseLayout.astro` — single layout
- `e2e/` — Playwright specs (see `e2e-testing` skill)

## Path aliases (tsconfig)

```
@components/*  -> src/components/*
@features/*    -> src/features/*
@layouts/*     -> src/layouts/*
@pages/*       -> src/pages/*
@public/*      -> public/*
@styles/*      -> src/styles/*
@types/*       -> src/types/*
```

## Testing

- Unit tests use `happy-dom` with `globals: true` (no imports needed for `describe`/`it`/`expect`)
- `@testing-library/jest-dom/vitest` is loaded in `src/vitest-setup.ts` for DOM matchers
- Run e2e with `pnpm test:e2e` (or `pnpm test:e2e:podman` where browsers can't be installed) — see the `e2e-testing` skill for pitfalls

## Verification

When verifying implementations, follow the global `verification` skill.

Additionally, read and comply with [project verification guidelines](docs/project-verification.md).
These guidelines define project-specific verification requirements.

## Bug fixes

When you find a bug, always check the existing tests for that code first. If no test covers the topic, create one that reproduces the bug (fails before the fix, passes after it).

## Task completion checklist

When all requested tasks/todos are done, before ending the reply:

1. **Memory** — if the Engram `mem_save` tool is available, consider whether the work is important enough to persist (bug fix, decision, architecture, discovery, convention, config change) and save it using the What/Why/Where/Learned format. If the tool isn't available, skip this step. Always skip trivial or obvious changes.
2. **Commit message** — suggest a conventional commit message for the changes (use the `commit-message` skill), written with no leading whitespace on its lines so it can be copied as is. Skip this step if `git status --porcelain` is empty (no changes to commit).
