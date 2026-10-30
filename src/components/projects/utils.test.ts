import { describe, expect, it } from "vitest";
import {
	cardMatches,
	createProjectsFilterHandlers,
	formatInlineMarkdown,
	formatShowingCount,
	getProjectHref,
	getStackPreview,
	normalizeText,
} from "./utils";

describe("normalizeText", () => {
	it("lowercases and strips diacritics", () => {
		expect(normalizeText("Gestión Pública")).toBe("gestion publica");
		expect(normalizeText("Next.js")).toBe("next.js");
	});
});

describe("cardMatches", () => {
	it("matches every project for the all tag without query", () => {
		expect(cardMatches("gov", "placsp tender", "all", "")).toBe(true);
	});

	it("filters by active tag", () => {
		expect(cardMatches("gov", "placsp tender", "gov", "")).toBe(true);
		expect(cardMatches("b2b", "lawyou", "gov", "")).toBe(false);
	});

	it("requires every query token to match the search text", () => {
		expect(cardMatches("saas", "avrios d3 canvas", "all", "d3 can")).toBe(true);
		expect(cardMatches("saas", "avrios d3 canvas", "all", "d3 wasm")).toBe(
			false,
		);
	});

	it("combines the tag filter with the query", () => {
		expect(cardMatches("bank", "santander nx shell", "bank", "nx")).toBe(true);
		expect(cardMatches("bank", "santander nx shell", "gov", "nx")).toBe(false);
	});

	it("ignores diacritics and casing in the query", () => {
		expect(
			cardMatches("gov", "gestión de licitaciones", "all", "GESTION"),
		).toBe(true);
	});
});

describe("getStackPreview", () => {
	it("returns at most the requested number of chips", () => {
		expect(getStackPreview(["a", "b", "c", "d", "e"])).toEqual([
			"a",
			"b",
			"c",
			"d",
		]);
		expect(getStackPreview(["a", "b"], 4)).toEqual(["a", "b"]);
	});
});

describe("formatShowingCount", () => {
	it("uses the singular template for one result", () => {
		expect(
			formatShowingCount(1, "Showing {n} project", "Showing {n} projects"),
		).toBe("Showing 1 project");
	});

	it("uses the plural template otherwise", () => {
		expect(
			formatShowingCount(
				0,
				"Mostrando {n} proyecto",
				"Mostrando {n} proyectos",
			),
		).toBe("Mostrando 0 proyectos");
		expect(
			formatShowingCount(6, "Showing {n} project", "Showing {n} projects"),
		).toBe("Showing 6 projects");
	});
});

describe("getProjectHref", () => {
	it("builds the locale-aware detail route", () => {
		expect(getProjectHref("vimcar", "en")).toBe("/projects/vimcar");
		expect(getProjectHref("vimcar", "es")).toBe("/es/proyectos/vimcar");
	});
});

describe("formatInlineMarkdown", () => {
	it("escapes html before formatting", () => {
		expect(formatInlineMarkdown("<b>not bold</b>")).toBe(
			"&lt;b&gt;not bold&lt;/b&gt;",
		);
	});

	it("formats bold and code spans", () => {
		expect(formatInlineMarkdown("Built with **Nx** and `Vite`")).toBe(
			"Built with <strong>Nx</strong> and <code>Vite</code>",
		);
	});

	it("keeps markdown syntax inside code spans untouched", () => {
		expect(formatInlineMarkdown("`**raw**`")).toBe("<code>**raw**</code>");
	});

	it("formats internal and external links", () => {
		expect(formatInlineMarkdown("See [docs](/docs)")).toBe(
			'See <a href="/docs">docs</a>',
		);
		expect(formatInlineMarkdown("See [site](https://example.com/page)")).toBe(
			'See <a href="https://example.com/page" rel="noopener noreferrer" target="_blank">site</a>',
		);
	});
});

describe("createProjectsFilterHandlers", () => {
	function createFilterRoot() {
		const root = document.createElement("div");
		root.innerHTML = `
			<button data-filter-tag="all" aria-pressed="true"></button>
			<button data-filter-tag="gov" aria-pressed="false"></button>
			<input data-search-input />
			<article data-project-card data-tags="gov" data-search-text="placsp tender"></article>
			<article data-project-card data-tags="bank" data-search-text="santander nx"></article>
			<p data-projects-count data-template-one="One {n}" data-template-other="Many {n}"></p>
			<p data-projects-empty hidden></p>
		`;
		document.body.append(root);
		return root;
	}

	it("returns null on incomplete markup", () => {
		const root = document.createElement("div");
		expect(createProjectsFilterHandlers(root)).toBeNull();
	});

	it("narrows cards by tag and updates the count text", () => {
		const root = createFilterRoot();
		const handlers = createProjectsFilterHandlers(root);
		const cards = root.querySelectorAll<HTMLElement>("[data-project-card]");
		const count = root.querySelector("[data-projects-count]");

		expect(count?.textContent).toBe("Many 2");

		handlers?.selectTag("gov");

		expect(cards[0].hidden).toBe(false);
		expect(cards[1].hidden).toBe(true);
		expect(count?.textContent).toBe("One 1");
		handlers?.destroy();
	});

	it("narrows cards by query and shows the empty state", () => {
		const root = createFilterRoot();
		const handlers = createProjectsFilterHandlers(root);
		const input = root.querySelector("[data-search-input]") as HTMLInputElement;
		const empty = root.querySelector<HTMLElement>("[data-projects-empty]");

		input.value = "santander";
		input.dispatchEvent(new Event("input", { bubbles: true }));
		expect(empty?.hidden).toBe(true);
		expect(root.querySelectorAll("[data-project-card][hidden]").length).toBe(1);

		input.value = "zzz";
		input.dispatchEvent(new Event("input", { bubbles: true }));
		expect(empty?.hidden).toBe(false);
		expect(root.querySelectorAll("[data-project-card][hidden]").length).toBe(2);

		input.value = "";
		input.dispatchEvent(new Event("input", { bubbles: true }));
		expect(empty?.hidden).toBe(true);
		handlers?.destroy();
	});
});
