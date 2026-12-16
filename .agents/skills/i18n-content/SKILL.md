---
name: i18n-content
description: Add or edit localized pages and translations in this repo (en default, es prefixed with /es/). Use when creating or translating pages, editing src/features/i18n/ or src/features/navigation/, the routes map, or anything under src/pages/es/.
---

# i18n in this repo

- Locales: `en` (default, no URL prefix), `es` (prefixed with `/es/`). The `Lang` type is derived from the `LANGUAGES` constant in `src/features/i18n/constants.ts`.
- UI chrome and short labels live in `src/features/i18n/ui.ts`; route maps in the `routes` object in `src/features/navigation/constants.ts`.
- Pages are thin `.astro` route wrappers importing a page-level component from `src/pages/_pages/` (e.g. `about.astro` → `AboutPage.astro`); only the home pages are MDX route files (`src/pages/index.mdx`, `src/pages/es/index.mdx`), and nested MDX content lives under the route dir (e.g. `src/pages/about/mexico.mdx`, `src/pages/es/sobre-mi/mexico.mdx`).
- Project case studies are collection entries in `src/content/projects/{en,es}/<slug>.mdx`. Keep the same slugs in both locales (`src/components/projects/content.test.ts` enforces it), translate the text and media `alt` per locale, and point media `src` at files under `public/` (e.g. `/images/projects/<file>.webp`).
- Resolve the current language with `getLangFromUrl(Astro.url)`; concrete locale routes have no `Astro.params.lang`.
- When adding or changing a page: create the route wrapper in both locales, put the page component in `src/pages/_pages/`, and add entries to both maps in `routes` — never ship one locale alone.
