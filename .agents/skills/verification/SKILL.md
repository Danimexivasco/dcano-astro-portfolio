---
name: verification
description: Run the full verification suite (audit, lint, unit tests, e2e) for this repo. Use when asked to "verify", "run all checks", "make sure everything passes", or validate changes before finishing a task or preparing a commit.
---

# Verification

- `pnpm verify` runs: `pnpm audit` → `pnpm check` (Biome) → `pnpm test:unit` → `pnpm test:e2e`.
- OS selection:
  - **Linux/Fedora** → `pnpm verify:fedora` — e2e runs inside the official Playwright image via Podman (see `e2e-testing` skill); native browser install fails on Fedora.
  - **Windows** → `pnpm verify`.
- Port 4321 must be free — a running `pnpm dev` makes e2e fail instead of testing the wrong build.
- Fedora only: Podman must be available; the container is removed on any exit (failure, Ctrl+C, signal).
