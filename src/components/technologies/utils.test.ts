import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
	createTechnologyFilter,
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
		expect(techIconSrc("react_query", "dark")).toBe(
			"/icons/mono/dark/react_query.svg",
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

describe("createTechnologyFilter", () => {
	let modal: HTMLDivElement;
	let panel: HTMLDivElement;
	let filterInput: HTMLInputElement;
	let zodItem: HTMLLIElement;
	let reactItem: HTMLLIElement;
	let sectionOne: HTMLDivElement;
	let sectionTwo: HTMLDivElement;

	beforeEach(() => {
		modal = document.createElement("div");
		modal.id = "tech-modal";

		panel = document.createElement("div");
		panel.setAttribute("data-modal-panel", "");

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

		document.body.appendChild(modal);
	});

	afterEach(() => {
		document.body.replaceChildren();
	});

	it("filters items as the query changes", () => {
		const { handleFilterInput } = createTechnologyFilter("tech-modal");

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
		const { handleFilterInput } = createTechnologyFilter("tech-modal");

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
		const { init } = createTechnologyFilter("tech-modal");
		init();

		filterInput.value = "zod";
		filterInput.dispatchEvent(new Event("input", { bubbles: true }));
		expect(reactItem.classList.contains("hidden")).toBe(true);

		modal.dispatchEvent(new CustomEvent("modal:close"));
		expect(filterInput.value).toBe("");
		expect(zodItem.classList.contains("hidden")).toBe(false);
		expect(reactItem.classList.contains("hidden")).toBe(false);
	});

	it("wires the filter input through init and cleans up on destroy", () => {
		const { init, destroy } = createTechnologyFilter("tech-modal");
		init();

		filterInput.value = "react";
		filterInput.dispatchEvent(new Event("input", { bubbles: true }));
		expect(reactItem.classList.contains("hidden")).toBe(false);
		expect(zodItem.classList.contains("hidden")).toBe(true);

		destroy();

		filterInput.value = "";
		filterInput.dispatchEvent(new Event("input", { bubbles: true }));
		expect(zodItem.classList.contains("hidden")).toBe(true);
	});
});
