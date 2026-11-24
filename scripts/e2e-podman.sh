#!/usr/bin/env bash
# Runs the Playwright e2e suite inside the official Playwright container via
# Podman. Needed on distros where `playwright install` cannot install browsers
# (e.g. Fedora — see microsoft/playwright#26482).
#
# Usage: pnpm test:e2e:podman [playwright test args...]
set -euo pipefail

command -v podman >/dev/null || { echo "error: podman is required" >&2; exit 1; }

cd "$(dirname "$0")/.."

# Keep the container image in sync with the installed @playwright/test version.
IMAGE="mcr.microsoft.com/playwright:v$(node -p "require('@playwright/test/package.json').version")"
NAME="dcano-e2e-podman"

# Remove any container left over from a hard kill of a previous run, and always
# clean up on exit (test failure, Ctrl+C, SIGTERM, normal completion).
cleanup() { podman rm -f "$NAME" >/dev/null 2>&1 || true; }
trap cleanup EXIT INT TERM
cleanup

# The host's node_modules is linux-x64/glibc just like the container image, so
# it is reused as-is — no install step needed inside the container. corepack
# activates the pnpm version pinned by `packageManager`, so the webServer
# (`pnpm run start`) and tests run with the same tooling as on the host.
# COREPACK_HOME is a named volume so the pnpm tarball is downloaded once, not
# on every run (the container itself is ephemeral).
podman run --rm --init --name "$NAME" \
	--security-opt label=disable \
	-e COREPACK_HOME=/corepack-cache \
	-v dcano-e2e-corepack:/corepack-cache \
	-v "$PWD:/workspace" -w /workspace \
	"$IMAGE" \
	bash -c 'corepack enable && exec pnpm exec playwright test "$@"' playwright "$@"
