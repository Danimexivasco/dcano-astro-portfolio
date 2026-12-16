import { afterEach, describe, expect, it } from "vitest";
import { getFocusableWithin, trapFocusTab } from "./focusTrap";

function createContainer() {
	const container = document.createElement("div");
	const first = document.createElement("button");
	const middle = document.createElement("a");
	middle.setAttribute("href", "#");
	const last = document.createElement("input");
	container.append(first, middle, last);
	document.body.appendChild(container);
	return { container, first, middle, last };
}

function tabEvent(shiftKey = false) {
	return new KeyboardEvent("keydown", {
		key: "Tab",
		shiftKey,
		cancelable: true,
	});
}

afterEach(() => {
	document.body.replaceChildren();
});

describe("getFocusableWithin", () => {
	it("returns tab-reachable elements in DOM order", () => {
		const { container, first, middle, last } = createContainer();
		expect(getFocusableWithin(container)).toEqual([first, middle, last]);
	});

	it("skips disabled, hidden and non-focusable elements", () => {
		const { container, first, middle, last } = createContainer();
		(last as HTMLInputElement).disabled = true;
		const hidden = document.createElement("button");
		hidden.hidden = true;
		container.append(hidden, document.createElement("span"));

		expect(getFocusableWithin(container)).toEqual([first, middle]);
	});
});

describe("trapFocusTab", () => {
	it("ignores non-Tab keys", () => {
		const { container } = createContainer();
		const event = new KeyboardEvent("keydown", {
			key: "Escape",
			cancelable: true,
		});

		expect(trapFocusTab(event, container)).toBe(false);
		expect(event.defaultPrevented).toBe(false);
	});

	it("wraps forward from the last element to the first", () => {
		const { container, first, last } = createContainer();
		last.focus();

		const event = tabEvent();
		expect(trapFocusTab(event, container)).toBe(true);
		expect(event.defaultPrevented).toBe(true);
		expect(document.activeElement).toBe(first);
	});

	it("wraps at the last visible element, ignoring hidden ones", () => {
		const { container, first, last } = createContainer();
		const hidden = document.createElement("button");
		hidden.hidden = true;
		container.appendChild(hidden);
		last.focus();

		const event = tabEvent();
		expect(trapFocusTab(event, container)).toBe(true);
		expect(document.activeElement).toBe(first);
	});

	it("lets Tab pass through when focus is not at the boundary", () => {
		const { container, middle, last } = createContainer();
		middle.focus();

		const event = tabEvent();
		expect(trapFocusTab(event, container)).toBe(false);
		expect(event.defaultPrevented).toBe(false);
		expect(document.activeElement).toBe(middle);
		expect(last).toBeDefined();
	});

	it("wraps backward from the first element to the last", () => {
		const { container, first, last } = createContainer();
		first.focus();

		const event = tabEvent(true);
		expect(trapFocusTab(event, container)).toBe(true);
		expect(event.defaultPrevented).toBe(true);
		expect(document.activeElement).toBe(last);
	});

	it("lets Shift+Tab pass through when focus is not at the boundary", () => {
		const { container, first, middle } = createContainer();
		middle.focus();

		const event = tabEvent(true);
		expect(trapFocusTab(event, container)).toBe(false);
		expect(document.activeElement).toBe(middle);
		expect(first).toBeDefined();
	});

	it("pulls focus back in when it sits outside the container", () => {
		const { container, first, last } = createContainer();
		const outside = document.createElement("button");
		document.body.appendChild(outside);
		outside.focus();

		const forward = tabEvent();
		expect(trapFocusTab(forward, container)).toBe(true);
		expect(document.activeElement).toBe(first);

		outside.focus();
		const backward = tabEvent(true);
		expect(trapFocusTab(backward, container)).toBe(true);
		expect(document.activeElement).toBe(last);
	});

	it("does nothing when the container has no focusable elements", () => {
		const container = document.createElement("div");
		document.body.appendChild(container);

		const event = tabEvent();
		expect(trapFocusTab(event, container)).toBe(false);
		expect(event.defaultPrevented).toBe(false);
	});
});
