import { classNames } from "src/utils/classNames";
import type { SearchInputHandlers } from "./types";

const inputBaseClasses =
	"w-full appearance-none [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden rounded-xl squircle border border-border bg-bg py-2 pl-10 pr-10 text-small text-text placeholder:text-text-muted focus:border-primary";

export function getSearchInputClasses(className: string = ""): string {
	return classNames(inputBaseClasses, className);
}

/** Shortcut badge text: Command-K on macOS, Ctrl-K everywhere else. */
export function getSearchShortcutLabel(platform: string): string {
	return /mac/i.test(platform) ? "⌘K" : "Ctrl+k";
}

export function createSearchInputHandlers(
	root: Element,
): SearchInputHandlers | null {
	const input = root.querySelector<HTMLInputElement>("[data-search-input]");
	const clearButton = root.querySelector<HTMLButtonElement>(
		"[data-search-clear]",
	);

	if (!input || !clearButton) return null;

	const shortcutHint = root.querySelector<HTMLElement>(
		"[data-search-shortcut]",
	);
	if (shortcutHint) {
		shortcutHint.textContent = getSearchShortcutLabel(
			navigator.platform || navigator.userAgent,
		);
	}

	function syncIndicators() {
		const hasValue = input.value !== "";
		clearButton.hidden = !hasValue;
		if (shortcutHint) shortcutHint.hidden = hasValue;
	}

	function clear() {
		input.value = "";
		input.dispatchEvent(new Event("input", { bubbles: true }));
		input.focus();
		syncIndicators();
	}

	function handleInput() {
		syncIndicators();
	}

	// Ctrl+K / Cmd+K focuses the search, but only when it is actually visible.
	function handleShortcut(event: KeyboardEvent) {
		if (!(event.ctrlKey || event.metaKey)) return;
		if (event.key.toLowerCase() !== "k") return;
		if (input.checkVisibility?.() === false) return;
		event.preventDefault();
		input.focus();
	}

	input.addEventListener("input", handleInput);
	clearButton.addEventListener("click", clear);
	document.addEventListener("keydown", handleShortcut);
	syncIndicators();

	return {
		clear,
		destroy() {
			input.removeEventListener("input", handleInput);
			clearButton.removeEventListener("click", clear);
			document.removeEventListener("keydown", handleShortcut);
		},
	};
}
