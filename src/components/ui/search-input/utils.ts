import { classNames } from "src/utils/classNames";
import type { SearchInputHandlers } from "./types";

const inputBaseClasses =
	"w-full appearance-none [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden rounded-full squircle border border-border bg-bg py-2 pl-10 pr-10 text-small text-text placeholder:text-text-muted focus:border-primary";

export function getSearchInputClasses(className: string = ""): string {
	return classNames(inputBaseClasses, className);
}

export function createSearchInputHandlers(
	root: Element,
): SearchInputHandlers | null {
	const input = root.querySelector<HTMLInputElement>("[data-search-input]");
	const clearButton = root.querySelector<HTMLButtonElement>(
		"[data-search-clear]",
	);

	if (!input || !clearButton) return null;

	function syncClearButton() {
		clearButton.hidden = input.value === "";
	}

	function clear() {
		input.value = "";
		input.dispatchEvent(new Event("input", { bubbles: true }));
		input.focus();
		syncClearButton();
	}

	function handleInput() {
		syncClearButton();
	}

	input.addEventListener("input", handleInput);
	clearButton.addEventListener("click", clear);
	syncClearButton();

	return {
		clear,
		destroy() {
			input.removeEventListener("input", handleInput);
			clearButton.removeEventListener("click", clear);
		},
	};
}
