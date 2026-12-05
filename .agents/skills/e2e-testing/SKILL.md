---
name: e2e-testing
description: Run and write Playwright e2e tests in this repo. Use when running pnpm test:e2e, debugging e2e failures or flakiness, or adding specs in e2e/.
---

# E2E testing (Playwright)

- Specs live in `e2e/` (button, i18n, theme-switcher).
- `pnpm test:e2e` uses `webServer.command: "pnpm run start"` (builds then previews).
- Port 4321 must be free when running e2e — `reuseExistingServer` is `false`, so a running `pnpm dev` makes the run fail instead of silently testing the wrong build.
- Browsers: `pnpm exec playwright install --with-deps`.
- On distros where Playwright can't install browsers (e.g. Fedora, microsoft/playwright#26482), use `pnpm test:e2e:podman` — it runs the suite inside the official Playwright image via Podman (`scripts/e2e-podman.sh`) and removes the container on any exit (failure, Ctrl+C, signal).
- The CI build job bakes `test@example.com` into the `dist` artifact that e2e previews.
