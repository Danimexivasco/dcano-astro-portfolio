import { afterEach, describe, expect, it, vi } from "vitest";
import {
	armProjectsScroll,
	cardMatches,
	createProjectsFilterHandlers,
	findTechIcon,
	formatShowingCount,
	getAdjacentProjects,
	getMetadataGridSpans,
	getProjectHref,
	normalizeText,
	PROJECTS_SCROLL_ARM_KEY,
	PROJECTS_SCROLL_KEY,
	restoreProjectsScroll,
	saveProjectsScroll,
	sortTags,
} from "./utils";

describe("sortTags", () => {
	it("orders shared tags identically regardless of input order", () => {
		expect(sortTags(["TypeScript", "React", "Firebase"])).toEqual(
			sortTags(["Firebase", "React", "TypeScript"]),
		);
	});

	it("puts catalog technologies first, then the rest alphabetically", () => {
		expect(sortTags(["DDD", "React", "i18n", "TypeScript"])).toEqual([
			"TypeScript",
			"React",
			"DDD",
			"i18n",
		]);
	});

	it("matches catalog names ignoring case, spaces and punctuation", () => {
		expect(sortTags(["TanStackQuery", "Next.js", "SASS"])).toEqual([
			"Next.js",
			"SASS",
			"TanStackQuery",
		]);
	});

	it("does not mutate the input array", () => {
		const tags = ["TypeScript", "React"];
		sortTags(tags);
		expect(tags).toEqual(["TypeScript", "React"]);
	});
});

describe("getMetadataGridSpans", () => {
	it("pairs links with a small stack on a shared row", () => {
		// side project: role+period fill row 1, links+stack share row 2
		expect(getMetadataGridSpans(2, 1, 0)).toEqual({
			links: false,
			stack: false,
		});
		// client+agency fill row 2, links+stack share row 3
		expect(getMetadataGridSpans(3, 1, 2)).toEqual({
			links: false,
			stack: false,
		});
	});

	it("spans the stack when it is too large for half a cell", () => {
		expect(getMetadataGridSpans(5, 1, 0)).toEqual({ links: true, stack: true });
		expect(getMetadataGridSpans(8, 1, 2)).toEqual({ links: true, stack: true });
	});

	it("lets the stack fill the leftover cell of an odd meta row", () => {
		expect(getMetadataGridSpans(2, 0, 1)).toEqual({
			links: false,
			stack: false,
		});
	});

	it("keeps links out of the leftover cell only when it is single", () => {
		// odd meta: links fills the leftover cell, stack spans its own row
		expect(getMetadataGridSpans(2, 1, 1)).toEqual({
			links: false,
			stack: true,
		});
		// two links need the full row
		expect(getMetadataGridSpans(2, 2, 0)).toEqual({ links: true, stack: true });
	});

	it("spans a lone small stack to avoid a trailing hole", () => {
		expect(getMetadataGridSpans(2, 0, 0)).toEqual({
			links: false,
			stack: true,
		});
		expect(getMetadataGridSpans(2, 0, 2)).toEqual({
			links: false,
			stack: true,
		});
	});
});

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

	it("matches when any of the comma-separated tags is active", () => {
		expect(cardMatches("gov,open-source", "cwa", "gov", "")).toBe(true);
		expect(
			cardMatches(
				"open-source,side-project",
				"cve depguard",
				"open-source",
				"",
			),
		).toBe(true);
		expect(cardMatches("gov,open-source", "cwa", "b2b", "")).toBe(false);
		expect(cardMatches("", "placsp tender", "gov", "")).toBe(false);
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

describe("findTechIcon", () => {
	it("matches catalog names case-insensitively", () => {
		expect(findTechIcon("Next.js")).toBe("next");
		expect(findTechIcon("Api")).toBe("api");
		expect(findTechIcon("  React ")).toBe("react");
	});

	it("resolves stack-only icons without a catalog entry", () => {
		expect(findTechIcon("Rust")).toBe("rust");
		expect(findTechIcon("Jenkins")).toBe("jenkins");
		expect(findTechIcon("Electron")).toBe("electron");
	});

	it("returns undefined for unknown technologies", () => {
		expect(findTechIcon("")).toBeUndefined();
	});
});

describe("getAdjacentProjects", () => {
	const projects = [{ id: "a" }, { id: "b" }, { id: "c" }];

	it("returns both neighbors for a middle project", () => {
		expect(getAdjacentProjects(projects, "b")).toEqual({
			prev: projects[0],
			next: projects[2],
		});
	});

	it("has no prev on the first and no next on the last project", () => {
		expect(getAdjacentProjects(projects, "a").prev).toBeUndefined();
		expect(getAdjacentProjects(projects, "a").next).toEqual(projects[1]);
		expect(getAdjacentProjects(projects, "c").prev).toEqual(projects[1]);
		expect(getAdjacentProjects(projects, "c").next).toBeUndefined();
	});

	it("returns no neighbors for an unknown id", () => {
		expect(getAdjacentProjects(projects, "zzz")).toEqual({
			prev: undefined,
			next: undefined,
		});
	});
});

describe("projects scroll preservation", () => {
	afterEach(() => {
		sessionStorage.clear();
		vi.restoreAllMocks();
	});

	it("saves the current scroll position", () => {
		vi.stubGlobal("scrollY", 800);
		saveProjectsScroll();
		expect(sessionStorage.getItem(PROJECTS_SCROLL_KEY)).toBe("800");
	});

	it("arms restoration from the back link", () => {
		armProjectsScroll();
		expect(sessionStorage.getItem(PROJECTS_SCROLL_ARM_KEY)).toBe("1");
	});

	it("restores the saved position only when armed, clearing both keys", () => {
		sessionStorage.setItem(PROJECTS_SCROLL_KEY, "800");
		armProjectsScroll();
		const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

		restoreProjectsScroll();

		expect(scrollTo).toHaveBeenCalledWith(0, 800);
		expect(sessionStorage.getItem(PROJECTS_SCROLL_KEY)).toBeNull();
		expect(sessionStorage.getItem(PROJECTS_SCROLL_ARM_KEY)).toBeNull();
	});

	it("discards the pending position when not armed (e.g. header nav)", () => {
		sessionStorage.setItem(PROJECTS_SCROLL_KEY, "800");
		const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

		restoreProjectsScroll();

		expect(scrollTo).not.toHaveBeenCalled();
		expect(sessionStorage.getItem(PROJECTS_SCROLL_KEY)).toBeNull();
	});

	it("does nothing without a saved position", () => {
		const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

		restoreProjectsScroll();

		expect(scrollTo).not.toHaveBeenCalled();
	});

	it("ignores invalid saved values", () => {
		sessionStorage.setItem(PROJECTS_SCROLL_KEY, "not-a-number");
		const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

		restoreProjectsScroll();

		expect(scrollTo).not.toHaveBeenCalled();
		expect(sessionStorage.getItem(PROJECTS_SCROLL_KEY)).toBeNull();
	});
});
