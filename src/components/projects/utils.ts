import type { Lang } from "@features/i18n";
import { routes } from "@features/navigation";
import type { ProjectsFilterHandlers } from "./types";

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
	if (activeTag !== "all" && tag !== activeTag) return false;

	const normalizedQuery = normalizeText(query).trim();
	if (normalizedQuery === "") return true;

	const haystack = normalizeText(searchText);
	return normalizedQuery
		.split(/\s+/)
		.every((token) => haystack.includes(token));
}

export function getStackPreview(stack: string[], max: number = 4): string[] {
	return stack.slice(0, max);
}

export function formatShowingCount(
	count: number,
	one: string,
	other: string,
): string {
	return (count === 1 ? one : other).replace("{n}", String(count));
}

export function getProjectHref(slug: string, lang: Lang): string {
	const prefix = lang === "es" ? "/es" : "";
	return `${prefix}/${routes[lang].projects}/${slug}`;
}

function escapeHtml(text: string): string {
	return text
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

export function formatInlineMarkdown(text: string): string {
	const escaped = escapeHtml(text);

	return escaped
		.split(/(`[^`]+`)/g)
		.map((segment) => {
			if (
				segment.length > 2 &&
				segment.startsWith("`") &&
				segment.endsWith("`")
			) {
				return `<code>${segment.slice(1, -1)}</code>`;
			}

			return segment
				.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
				.replace(
					/\[([^\]]+)\]\(([^)\s]+)\)/g,
					(_match: string, label: string, href: string) => {
						const external = /^https?:\/\//i.test(href);
						const attrs = external
							? ' rel="noopener noreferrer" target="_blank"'
							: "";
						return `<a href="${href}"${attrs}>${label}</a>`;
					},
				);
		})
		.join("");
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
