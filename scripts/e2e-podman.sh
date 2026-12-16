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
# it is reused as-is — no install step or package manager needed inside the
# container: the node_modules/.bin shims are POSIX shell scripts that exec
# node directly. The image ships Node >= 25, which no longer bundles corepack,
# so pnpm can't be enabled there anymore. PW_SERVER_COMMAND swaps the default
# `pnpm run start` webServer command (see playwright.config.ts) for direct
# shim invocations of the same `astro build && astro preview` steps.
podman run --rm --init --name "$NAME" \
	--security-opt label=disable \
	-e PW_SERVER_COMMAND="node_modules/.bin/astro build && node_modules/.bin/astro preview" \
	-v "$PWD:/workspace" -w /workspace \
	"$IMAGE" \
	bash -c 'exec node_modules/.bin/playwright test "$@"' playwright "$@"
