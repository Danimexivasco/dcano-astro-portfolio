# AGENTS.md

## Stack

- Astro 7 + Tailwind CSS v4 + MDX
- pnpm (locked at 10.28.0), Node >= 24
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

## Code style

- Biome enforces: **tabs**, **double quotes**, Tailwind CSS directive support
- `*.astro` files: Biome relaxes `useConst`, `useImportType`, `noUnusedVariables`, `noUnusedImports`
- Pre-commit hook runs `biome check --write` on staged `*.{js,ts,jsx,tsx,astro,json,css}`
- Commit messages must be conventional (`feat:`, `fix:`, `chore:`, etc.) — enforced by commitlint
- Commit message body lines must be at most 100 characters (`body-max-line-length`, from `@commitlint/config-conventional`)

## Project structure

- `src/components/ui/` — reusable UI primitives (badge, button, link), each in its own folder with `types.ts`, `utils.ts`, and co-located tests
- `src/features/i18n/` — i18n system: `constants.ts` (locales), `ui.ts` (translations + route maps), `utils.ts` (runtime helpers), `components/LanguagePicker.astro`
- `src/features/theme/` — dark/light theme toggle
- `src/pages/es/` — locale-prefixed routes (e.g. `/es/sistema-de-diseno`); localized pages are MDX route files (e.g. `src/pages/es/index.mdx`)
- `src/pages/index.mdx` — root page (default locale, no prefix)
- `src/pages/_pages/` — page-level Astro components extracted from routes
- `src/content/` — content collections for repeated content (e.g. future projects; none yet)
- `src/layouts/BaseLayout.astro` — single layout
- `e2e/` — Playwright specs (button, i18n, theme-switcher)

## i18n

- Locales: `en` (default), `es`
- Default locale has no URL prefix; `es` routes prefixed with `/es/`
- UI chrome and short labels live in `src/features/i18n/ui.ts`; route maps in the `routes` object
- Page copy and rich text live in MDX route files (`src/pages/index.mdx`, `src/pages/es/index.mdx`); repeated content uses collections under `src/content/`
- Resolve the current language with `getLangFromUrl(Astro.url)` (concrete locale routes have no `Astro.params.lang`)
- `Lang` type is derived from the `LANGUAGES` constant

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
- E2e tests need Playwright browsers installed: `pnpm exec playwright install --with-deps`
- E2e uses `webServer.command: "pnpm run start"` (builds then previews)
- Port 4321 must be free when running e2e — `reuseExistingServer` is `false`, so a running `pnpm dev` makes the run fail instead of silently testing the wrong build
- On distros where Playwright can't install browsers (e.g. Fedora, see microsoft/playwright#26482), use `pnpm test:e2e:podman` — it runs the suite inside the official Playwright image via Podman (`scripts/e2e-podman.sh`) and removes the container on any exit (failure, Ctrl+C, signal)
- CI order: audit → install → build → unit tests → e2e tests (the build job bakes `test@example.com` into the `dist` artifact that e2e previews)

## CI

- Runs on push to `main` and PRs to `main`/`development`
- First job is `audit` (`pnpm audit --ignore-registry-errors`, lockfile-only, no install); every other job `needs: audit`, so a failing audit skips install/build/tests
- Security policy lives in `pnpm-workspace.yaml`: `overrides` pin exact patched versions of vulnerable transitive deps, `auditConfig.ignoreCves` documents the single unfixable CVE (braces, CVE-2026-93687) — keep both in sync with `pnpm audit` (must exit 0)
- PR titles must be conventional (enforced by `action-semantic-pull-request`)
- Releases only trigger when `github.repository_owner == github.actor`

## Bug fixes

When you find a bug, always check the existing tests for that code first. If no test covers the topic, create one that reproduces the bug (fails before the fix, passes after it).

## Task completion checklist

When all requested tasks/todos are done, before ending the reply:

1. **Memory** — consider whether the work is important enough to persist in Engram (bug fix, decision, architecture, discovery, convention, config change). If yes, save it with `mem_save` using the What/Why/Where/Learned format. Skip trivial or obvious changes.
2. **Commit message** — run the `/git-commit-message` command and show the user the suggested conventional commit message. Write the message with no leading whitespace on its lines so it can be copied as is. Skip this step if `git status --porcelain` is empty (no changes to commit).
