import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { isScrollLocked, unlockScroll } from "../../utils/scrollLock";
import {
	createTechnologiesModalHandlers,
	TECHNOLOGIES_ROWS,
	TECHNOLOGY_SECTIONS,
	techIconSrc,
	technologyMatches,
} from "./utils";

describe("technology data", () => {
	it("has 4 rows with 6 items each", () => {
		expect(TECHNOLOGIES_ROWS).toHaveLength(4);
		for (const row of TECHNOLOGIES_ROWS) {
			expect(row.items).toHaveLength(6);
		}
	});

	it("includes every row item in the full catalog", () => {
		const names = new Set(
			TECHNOLOGY_SECTIONS.flatMap((section) =>
				section.items.map((tech) => tech.name),
			),
		);
		for (const row of TECHNOLOGIES_ROWS) {
			for (const item of row.items) {
				expect(names.has(item.name)).toBe(true);
			}
		}
	});

	it("lists every catalog technology exactly once across sections", () => {
		const all = TECHNOLOGY_SECTIONS.flatMap((section) => section.items);
		expect(new Set(all.map((tech) => tech.name)).size).toBe(all.length);
	});

	it("builds theme-aware icon paths under /icons/mono", () => {
		expect(techIconSrc("react", "light")).toBe("/icons/mono/light/react.svg");
		expect(techIconSrc("react", "dark")).toBe("/icons/mono/dark/react.svg");
		expect(techIconSrc("react_query", "light")).toBe(
			"/icons/mono/light/react_query.svg",
		);
	});
});

describe("technologyMatches", () => {
	it("matches everything on empty or whitespace-only queries", () => {
		expect(technologyMatches("Zod", "")).toBe(true);
		expect(technologyMatches("Zod", "   ")).toBe(true);
	});

	it("matches case-insensitive substrings", () => {
		expect(technologyMatches("TypeScript", "type")).toBe(true);
		expect(technologyMatches("TypeScript", "SCRIPT")).toBe(true);
		expect(technologyMatches("Next.js", "next")).toBe(true);
	});

	it("rejects non-matching queries", () => {
		expect(technologyMatches("Zod", "react")).toBe(false);
	});
});

describe("createTechnologiesModalHandlers", () => {
	let modal: HTMLDivElement;
	let panel: HTMLDivElement;
	let trigger: HTMLButtonElement;
	let closeButton: HTMLButtonElement;
	let filterInput: HTMLInputElement;
	let zodItem: HTMLLIElement;
	let reactItem: HTMLLIElement;
	let sectionOne: HTMLDivElement;
	let sectionTwo: HTMLDivElement;

	beforeEach(() => {
		trigger = document.createElement("button");
		trigger.id = "unlock-trigger";
		trigger.setAttribute("aria-expanded", "false");

		modal = document.createElement("div");
		modal.id = "tech-modal";
		modal.classList.add("hidden");
		modal.setAttribute("data-open", "false");

		panel = document.createElement("div");
		panel.setAttribute("data-modal-panel", "");

		closeButton = document.createElement("button");
		closeButton.setAttribute("data-modal-close", "");
		panel.appendChild(closeButton);

		filterInput = document.createElement("input");
		filterInput.setAttribute("data-modal-filter", "");
		panel.appendChild(filterInput);

		zodItem = document.createElement("li");
		zodItem.setAttribute("data-tech-name", "zod");
		reactItem = document.createElement("li");
		reactItem.setAttribute("data-tech-name", "react");
		sectionOne = document.createElement("div");
		sectionOne.setAttribute("data-tech-section", "");
		sectionTwo = document.createElement("div");
		sectionTwo.setAttribute("data-tech-section", "");
		sectionOne.appendChild(zodItem);
		sectionTwo.appendChild(reactItem);
		panel.appendChild(sectionOne);
		panel.appendChild(sectionTwo);

		modal.appendChild(panel);

		document.body.appendChild(trigger);
		document.body.appendChild(modal);
	});

	afterEach(() => {
		document.body.replaceChildren();
		while (isScrollLocked()) unlockScroll();
	});

	it("opens and closes, syncing aria-expanded and the hidden class", () => {
		const { open, close } = createTechnologiesModalHandlers(
			"tech-modal",
			"unlock-trigger",
		);

		open();
		expect(modal.classList.contains("hidden")).toBe(false);
		expect(modal.classList.contains("flex")).toBe(true);
		expect(trigger.getAttribute("aria-expanded")).toBe("true");
		expect(isScrollLocked()).toBe(true);

		close();
		expect(modal.classList.contains("hidden")).toBe(true);
		expect(modal.classList.contains("flex")).toBe(false);
		expect(trigger.getAttribute("aria-expanded")).toBe("false");
		expect(isScrollLocked()).toBe(false);
	});

	it("closes when the click lands outside the panel", () => {
		const { open, handleOutsideClick } = createTechnologiesModalHandlers(
			"tech-modal",
			"unlock-trigger",
		);
		open();

		handleOutsideClick({ target: modal } as unknown as MouseEvent);

		expect(modal.getAttribute("data-open")).toBe("false");
		expect(modal.classList.contains("hidden")).toBe(true);
	});

	it("stays open when the click lands inside the panel", () => {
		const { open, handleOutsideClick } = createTechnologiesModalHandlers(
			"tech-modal",
			"unlock-trigger",
		);
		open();

		handleOutsideClick({ target: closeButton } as unknown as MouseEvent);

		expect(modal.getAttribute("data-open")).toBe("true");
	});

	it("closes on Escape and returns focus to the trigger", () => {
		const { open, handleKeydown } = createTechnologiesModalHandlers(
			"tech-modal",
			"unlock-trigger",
		);
		open();

		handleKeydown(new KeyboardEvent("keydown", { key: "Escape" }));

		expect(modal.classList.contains("hidden")).toBe(true);
		expect(document.activeElement).toBe(trigger);
	});

	it("ignores Escape when the modal is closed", () => {
		const { handleKeydown } = createTechnologiesModalHandlers(
			"tech-modal",
			"unlock-trigger",
		);

		handleKeydown(new KeyboardEvent("keydown", { key: "Escape" }));

		expect(modal.classList.contains("hidden")).toBe(true);
		expect(document.activeElement).not.toBe(trigger);
	});

	it("traps Tab focus inside the panel when open", () => {
		const { open, handleKeydown } = createTechnologiesModalHandlers(
			"tech-modal",
			"unlock-trigger",
		);
		open();
		filterInput.focus();

		const forward = new KeyboardEvent("keydown", {
			key: "Tab",
			cancelable: true,
		});
		handleKeydown(forward);
		expect(forward.defaultPrevented).toBe(true);
		expect(document.activeElement).toBe(closeButton);

		const backward = new KeyboardEvent("keydown", {
			key: "Tab",
			shiftKey: true,
			cancelable: true,
		});
		handleKeydown(backward);
		expect(backward.defaultPrevented).toBe(true);
		expect(document.activeElement).toBe(filterInput);
	});

	it("ignores Tab when the modal is closed", () => {
		const { handleKeydown } = createTechnologiesModalHandlers(
			"tech-modal",
			"unlock-trigger",
		);

		const event = new KeyboardEvent("keydown", {
			key: "Tab",
			cancelable: true,
		});
		handleKeydown(event);

		expect(event.defaultPrevented).toBe(false);
		expect(document.activeElement).not.toBe(closeButton);
		expect(document.activeElement).not.toBe(filterInput);
	});

	it("wires trigger, close button, overlay and Escape through init", () => {
		const { init, destroy } = createTechnologiesModalHandlers(
			"tech-modal",
			"unlock-trigger",
		);
		init();

		trigger.click();
		expect(modal.getAttribute("data-open")).toBe("true");

		closeButton.click();
		expect(modal.getAttribute("data-open")).toBe("false");

		trigger.click();
		modal.click();
		expect(modal.getAttribute("data-open")).toBe("false");

		destroy();
	});

	it("filters items as the query changes", () => {
		const { handleFilterInput } = createTechnologiesModalHandlers(
			"tech-modal",
			"unlock-trigger",
		);

		filterInput.value = "zod";
		handleFilterInput();
		expect(zodItem.classList.contains("hidden")).toBe(false);
		expect(reactItem.classList.contains("hidden")).toBe(true);

		filterInput.value = "";
		handleFilterInput();
		expect(zodItem.classList.contains("hidden")).toBe(false);
		expect(reactItem.classList.contains("hidden")).toBe(false);
	});

	it("hides a section when the filter hides all of its items", () => {
		const { handleFilterInput } = createTechnologiesModalHandlers(
			"tech-modal",
			"unlock-trigger",
		);

		filterInput.value = "zod";
		handleFilterInput();
		expect(sectionOne.classList.contains("hidden")).toBe(false);
		expect(sectionTwo.classList.contains("hidden")).toBe(true);

		filterInput.value = "";
		handleFilterInput();
		expect(sectionOne.classList.contains("hidden")).toBe(false);
		expect(sectionTwo.classList.contains("hidden")).toBe(false);
	});

	it("resets the filter text and unhides items when the modal closes", () => {
		const { init, open, close } = createTechnologiesModalHandlers(
			"tech-modal",
			"unlock-trigger",
		);
		init();

		open();
		filterInput.value = "zod";
		filterInput.dispatchEvent(new Event("input", { bubbles: true }));
		expect(reactItem.classList.contains("hidden")).toBe(true);

		close();
		expect(filterInput.value).toBe("");
		expect(zodItem.classList.contains("hidden")).toBe(false);
		expect(reactItem.classList.contains("hidden")).toBe(false);
	});

	it("wires the filter input through init", () => {
		const { init, destroy } = createTechnologiesModalHandlers(
			"tech-modal",
			"unlock-trigger",
		);
		init();

		filterInput.value = "react";
		filterInput.dispatchEvent(new Event("input", { bubbles: true }));
		expect(reactItem.classList.contains("hidden")).toBe(false);
		expect(zodItem.classList.contains("hidden")).toBe(true);

		destroy();
	});
});
