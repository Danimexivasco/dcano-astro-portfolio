import { describe, expect, it } from "vitest";
import { createSearchInputHandlers, getSearchInputClasses } from "./utils";

function createSearchInputRoot(value: string): HTMLElement {
	const root = document.createElement("div");
	const input = document.createElement("input");
	input.setAttribute("data-search-input", "");
	input.value = value;
	const clearButton = document.createElement("button");
	clearButton.setAttribute("data-search-clear", "");
	root.append(input, clearButton);
	document.body.append(root);
	return root;
}

describe("getSearchInputClasses", () => {
	it("returns the shared pill input styles", () => {
		const classes = getSearchInputClasses().split(" ");
		expect(classes).toContain("rounded-full");
		expect(classes).toContain("squircle");
		expect(classes).toContain("border-border");
		expect(classes).toContain("placeholder:text-text-muted");
		expect(classes).toContain("[&::-webkit-search-cancel-button]:hidden");
		expect(classes).toContain("[&::-webkit-search-decoration]:hidden");
	});

	it("appends custom classes", () => {
		const classes = getSearchInputClasses("w-80").split(" ");
		expect(classes).toContain("w-80");
	});
});

describe("createSearchInputHandlers", () => {
	it("returns null when the structure is incomplete", () => {
		const root = document.createElement("div");
		root.append(document.createElement("input"));
		expect(createSearchInputHandlers(root)).toBeNull();
	});

	it("clears the value and dispatches an input event", () => {
		const root = createSearchInputRoot("next.js");
		const input = root.querySelector("input") as HTMLInputElement;
		const clearButton = root.querySelector("button") as HTMLButtonElement;
		const handlers = createSearchInputHandlers(root);
		let inputEvents = 0;
		input.addEventListener("input", () => {
			inputEvents += 1;
		});

		clearButton.click();

		expect(input.value).toBe("");
		expect(inputEvents).toBe(1);
		handlers?.destroy();
	});

	it("toggles the clear button as the value changes", () => {
		const root = createSearchInputRoot("");
		const input = root.querySelector("input") as HTMLInputElement;
		const clearButton = root.querySelector("button") as HTMLButtonElement;
		const handlers = createSearchInputHandlers(root);

		expect(clearButton.hidden).toBe(true);

		input.value = "react";
		input.dispatchEvent(new Event("input", { bubbles: true }));
		expect(clearButton.hidden).toBe(false);

		handlers?.clear();
		expect(clearButton.hidden).toBe(true);
		handlers?.destroy();
	});

	it("keeps multiple instances independent", () => {
		const first = createSearchInputRoot("one");
		const second = createSearchInputRoot("two");
		const firstHandlers = createSearchInputHandlers(first);
		const secondHandlers = createSearchInputHandlers(second);

		firstHandlers?.clear();

		expect((first.querySelector("input") as HTMLInputElement).value).toBe("");
		expect((second.querySelector("input") as HTMLInputElement).value).toBe(
			"two",
		);
		firstHandlers?.destroy();
		secondHandlers?.destroy();
	});

	it("stops reacting after destroy", () => {
		const root = createSearchInputRoot("value");
		const clearButton = root.querySelector("button") as HTMLButtonElement;
		const handlers = createSearchInputHandlers(root);
		handlers?.destroy();

		clearButton.click();

		expect((root.querySelector("input") as HTMLInputElement).value).toBe(
			"value",
		);
	});
});
