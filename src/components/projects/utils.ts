import { type Lang, useTranslatedPath } from "@features/i18n";
import { TECHNOLOGY_SECTIONS } from "../technologies/utils";
import type { ProjectsFilterHandlers } from "./types";

/** Stack names whose icon file matches the name exactly, without a catalog entry. */
const STACK_ONLY_ICONS = new Set(["electron", "jenkins", "rust"]);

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
