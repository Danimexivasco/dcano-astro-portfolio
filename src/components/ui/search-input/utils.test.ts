import { describe, expect, it } from "vitest";
import {
	createSearchInputHandlers,
	getSearchInputClasses,
	getSearchShortcutLabel,
} from "./utils";

function createSearchInputRoot(value: string): HTMLElement {
	const root = document.createElement("div");
	const input = document.createElement("input");
	input.setAttribute("data-search-input", "");
	input.value = value;
	const clearButton = document.createElement("button");
	clearButton.setAttribute("data-search-clear", "");
	const hint = document.createElement("kbd");
	hint.setAttribute("data-search-shortcut", "");
	root.append(input, clearButton, hint);
	document.body.append(root);
	return root;
}

function pressKey(init: KeyboardEventInit): KeyboardEvent {
	const event = new KeyboardEvent("keydown", { cancelable: true, ...init });
	document.dispatchEvent(event);
	return event;
}

describe("getSearchInputClasses", () => {
	it("returns the shared pill input styles", () => {
		const classes = getSearchInputClasses().split(" ");
		expect(classes).toContain("rounded-xl");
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

	it("toggles the clear button and shortcut hint as the value changes", () => {
		const root = createSearchInputRoot("");
		const input = root.querySelector("input") as HTMLInputElement;
		const clearButton = root.querySelector("button") as HTMLButtonElement;
		const hint = root.querySelector("kbd") as HTMLElement;
		const handlers = createSearchInputHandlers(root);

		expect(clearButton.hidden).toBe(true);
		expect(hint.hidden).toBe(false);

		input.value = "react";
		input.dispatchEvent(new Event("input", { bubbles: true }));
		expect(clearButton.hidden).toBe(false);
		expect(hint.hidden).toBe(true);

		handlers?.clear();
		expect(clearButton.hidden).toBe(true);
		expect(hint.hidden).toBe(false);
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

describe("getSearchShortcutLabel", () => {
	it("shows the command symbol on macOS", () => {
		expect(getSearchShortcutLabel("MacIntel")).toBe("⌘K");
	});

	it("shows Ctrl elsewhere", () => {
		expect(getSearchShortcutLabel("Win32")).toBe("Ctrl+k");
		expect(getSearchShortcutLabel("")).toBe("Ctrl+k");
	});
});

describe("search shortcut", () => {
	it("focuses the input on Ctrl+K and Cmd+K", () => {
		const root = createSearchInputRoot("");
		const input = root.querySelector("input") as HTMLInputElement;
		const handlers = createSearchInputHandlers(root);

		const ctrl = pressKey({ key: "k", ctrlKey: true });
		expect(document.activeElement).toBe(input);
		expect(ctrl.defaultPrevented).toBe(true);

		input.blur();
		const meta = pressKey({ key: "K", metaKey: true });
		expect(document.activeElement).toBe(input);
		expect(meta.defaultPrevented).toBe(true);
		handlers?.destroy();
	});

	it("ignores the shortcut when the input is not visible", () => {
		const root = createSearchInputRoot("");
		const handlers = createSearchInputHandlers(root);
		root.style.display = "none";

		const event = pressKey({ key: "k", ctrlKey: true });

		expect(event.defaultPrevented).toBe(false);
		expect(document.activeElement).not.toBe(root.querySelector("input"));
		handlers?.destroy();
	});

	it("ignores plain k keystrokes and stops after destroy", () => {
		const root = createSearchInputRoot("");
		const input = root.querySelector("input") as HTMLInputElement;
		const handlers = createSearchInputHandlers(root);

		const plain = pressKey({ key: "k" });
		expect(plain.defaultPrevented).toBe(false);
		expect(document.activeElement).not.toBe(input);

		handlers?.destroy();
		const afterDestroy = pressKey({ key: "k", ctrlKey: true });
		expect(afterDestroy.defaultPrevented).toBe(false);
		expect(document.activeElement).not.toBe(input);
	});
});
