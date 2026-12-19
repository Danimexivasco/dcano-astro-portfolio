# Project verification guidelines

Project-specific requirements that supplement the global `verification` skill workflow.

## Commands

- `pnpm verify` runs the full suite: `pnpm audit` → `pnpm check` (Biome) → `pnpm test:unit` → `pnpm test:e2e`.
- OS selection:
  - **Linux/Fedora** → `pnpm verify:fedora` — e2e runs inside the official Playwright image via Podman (see the `e2e-testing` skill); native browser install fails on Fedora.
  - **Windows** → `pnpm verify`.

## Preconditions

- Port 4321 must be free — a running `pnpm dev` makes e2e fail instead of testing the wrong build.
- Fedora only: Podman must be available; the container is removed on any exit (failure, Ctrl+C, signal).
