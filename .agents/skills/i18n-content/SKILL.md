---
name: i18n-content
description: Add or edit localized pages and translations in this repo (en default, es prefixed with /es/). Use when creating or translating pages, editing src/features/i18n/, the routes map, or anything under src/pages/es/.
---

# i18n in this repo

- Locales: `en` (default, no URL prefix), `es` (prefixed with `/es/`). The `Lang` type is derived from the `LANGUAGES` constant in `src/features/i18n/constants.ts`.
- UI chrome and short labels live in `src/features/i18n/ui.ts`; route maps in the `routes` object there.
- Page copy and rich text live in MDX route files: `src/pages/index.mdx` (en) and `src/pages/es/*.mdx` (es, e.g. `src/pages/es/index.mdx`).
- Page-level Astro components extracted from routes live in `src/pages/_pages/`.
- Repeated content (e.g. future projects) uses collections under `src/content/`.
- Resolve the current language with `getLangFromUrl(Astro.url)`; concrete locale routes have no `Astro.params.lang`.
- When adding or changing a page, add both locales and the matching route-map entries — never ship one locale alone.
