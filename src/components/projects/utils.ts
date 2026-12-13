import { type Lang, useTranslatedPath } from "@features/i18n";
import { TECHNOLOGY_SECTIONS } from "../technologies/utils";
import type { ProjectsFilterHandlers } from "./types";

/** Stack names whose icon file matches the name exactly, without a catalog entry. */
const STACK_ONLY_ICONS = new Set(["electron", "jenkins", "rust"]);

/** Catalog position of each technology (name normalized to [a-z0-9]), for tag ordering. */
const TECH_ORDER = new Map(
	TECHNOLOGY_SECTIONS.flatMap((section) => section.items).map((tech, index) => [
		tech.name.toLowerCase().replace(/[^a-z0-9]/g, ""),
		index,
	]),
);

/** Sorts tags consistently across cards: technologies in catalog order, then the rest alphabetically. */
export function sortTags(tags: string[]): string[] {
	const rank = (tag: string) =>
		TECH_ORDER.get(tag.toLowerCase().replace(/[^a-z0-9]/g, "")) ??
		Number.MAX_SAFE_INTEGER;
	return tags.slice().sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

/** Finds the tech icon file for a stack name from the content collection (case-insensitive). */
export function findTechIcon(name: string): string | undefined {
	const target = name.trim().toLowerCase();
	const icon = TECHNOLOGY_SECTIONS.flatMap((section) => section.items).find(
		(tech) => tech.name.toLowerCase() === target,
	)?.icon;
	return icon ?? (STACK_ONLY_ICONS.has(target) ? target : undefined);
}

export function normalizeText(text: string): string {
	return text
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "");
}

export function cardMatches(
	tag: string,
	searchText: string,
	activeTag: string,
	query: string,
): boolean {
	if (activeTag !== "all" && !tag.split(",").includes(activeTag)) return false;

	const normalizedQuery = normalizeText(query).trim();
	if (normalizedQuery === "") return true;

	const haystack = normalizeText(searchText);
	return normalizedQuery
		.split(/\s+/)
		.every((token) => haystack.includes(token));
}

export function formatShowingCount(
	count: number,
	one: string,
	other: string,
): string {
	return (count === 1 ? one : other).replace("{n}", String(count));
}

export function getProjectHref(slug: string, lang: Lang): string {
	return useTranslatedPath({ lang })(`/projects/${slug}`);
}

/**
 * Which metadata cells span both columns of the mobile 2-col grid.
 * Row flow: role+period fill row 1, client/agency the next 0–2 cells; links and
 * a small stack (≤4 icons fit a half cell) share the remaining row when possible.
 */
export function getMetadataGridSpans(
	stackCount: number,
	linkCount: number,
	metaCount: number,
): { links: boolean; stack: boolean } {
	const stackIsSmall = stackCount <= 4;
	const oddMeta = metaCount % 2 === 1;
	// a single links cell pairs with a small stack on a fresh even row
	const pairs = stackIsSmall && linkCount === 1 && !oddMeta;
	// an odd meta entry leaves one free cell: links fills it, otherwise the stack does
	return {
		links: linkCount > 0 && !pairs && !oddMeta,
		stack: !pairs && !(stackIsSmall && linkCount === 0 && oddMeta),
	};
}

/** sessionStorage key holding the list scroll position captured when a card link is followed. */
export const PROJECTS_SCROLL_KEY = "projects:scroll";
/** sessionStorage key set only when the detail page's "back to projects" link is clicked. */
export const PROJECTS_SCROLL_ARM_KEY = "projects:scroll:arm";

export function saveProjectsScroll(): void {
	sessionStorage.setItem(PROJECTS_SCROLL_KEY, String(window.scrollY));
}

export function armProjectsScroll(): void {
	sessionStorage.setItem(PROJECTS_SCROLL_ARM_KEY, "1");
}

/** Scrolls back to the captured position only when the back link armed it; always clears both keys. */
export function restoreProjectsScroll(): void {
	const armed = sessionStorage.getItem(PROJECTS_SCROLL_ARM_KEY) !== null;
	sessionStorage.removeItem(PROJECTS_SCROLL_ARM_KEY);
	const raw = sessionStorage.getItem(PROJECTS_SCROLL_KEY);
	sessionStorage.removeItem(PROJECTS_SCROLL_KEY);
	if (!armed) return;
	const y = Number(raw);
	if (raw !== null && Number.isFinite(y) && y > 0) window.scrollTo(0, y);
}

/** Returns the neighbors of a project id in an already sorted list. */
export function getAdjacentProjects<T extends { id: string }>(
	projects: T[],
	id: string,
): { prev: T | undefined; next: T | undefined } {
	const index = projects.findIndex((project) => project.id === id);
	return {
		prev: index > 0 ? projects[index - 1] : undefined,
		next:
			index !== -1 && index < projects.length - 1
				? projects[index + 1]
				: undefined,
	};
}

export function createProjectsFilterHandlers(
	root: Element,
): ProjectsFilterHandlers | null {
	const cards = Array.from(
		root.querySelectorAll<HTMLElement>("[data-project-card]"),
	);
	const tagButtons = Array.from(
		root.querySelectorAll<HTMLButtonElement>("[data-filter-tag]"),
	);
	const input = root.querySelector<HTMLInputElement>("[data-search-input]");
	const countEl = root.querySelector<HTMLElement>("[data-projects-count]");
	const emptyEl = root.querySelector<HTMLElement>("[data-projects-empty]");

	if (!input || tagButtons.length === 0) return null;

	let activeTag = "all";

	function applyFilters() {
		const query = input?.value ?? "";
		let visible = 0;

		for (const card of cards) {
			const show = cardMatches(
				card.dataset.tags ?? "",
				card.dataset.searchText ?? "",
				activeTag,
				query,
			);
			card.hidden = !show;
			if (show) visible += 1;
		}

		if (countEl) {
			const one = countEl.dataset.templateOne ?? "{n}";
			const other = countEl.dataset.templateOther ?? "{n}";
			countEl.textContent = formatShowingCount(visible, one, other);
		}

		if (emptyEl) emptyEl.hidden = visible !== 0;
	}

	function selectTag(tag: string) {
		activeTag = tag;
		for (const button of tagButtons) {
			button.setAttribute(
				"aria-pressed",
				String(button.dataset.filterTag === tag),
			);
		}
		applyFilters();
	}

	function handleTagClick(event: Event) {
		const button = event.currentTarget as HTMLButtonElement;
		selectTag(button.dataset.filterTag ?? "all");
	}

	function handleInput() {
		applyFilters();
	}

	for (const button of tagButtons) {
		button.addEventListener("click", handleTagClick);
	}
	input?.addEventListener("input", handleInput);
	applyFilters();

	return {
		destroy() {
			for (const button of tagButtons) {
				button.removeEventListener("click", handleTagClick);
			}
			input?.removeEventListener("input", handleInput);
		},
		selectTag,
		applyFilters,
	};
}
