import { createModalHandlers } from "src/utils/modal";
import type { TechnologyGroup } from "./types";

export type TechIconVariant = "light" | "dark";

export const TECHNOLOGIES_ROWS: TechnologyGroup[] = [
	{
		labelKey: "technologies.label.mainly",
		items: [
			{ name: "Typescript", icon: "ts" },
			{ name: "React", icon: "react" },
			{ name: "TanStack Query", icon: "react_query" },
			{ name: "Zustand", icon: "zustand" },
			{ name: "Vite", icon: "vite" },
			{ name: "Zod", icon: "zod" },
		],
	},
	{
		labelKey: "technologies.label.classics",
		items: [
			{ name: "HTML 5", icon: "html5" },
			{ name: "CSS 3", icon: "css3" },
			{ name: "Javascript", icon: "js" },
			{ name: "Tailwind CSS", icon: "tailwind" },
			{ name: "Shadcn UI", icon: "shadcn" },
			{ name: "Material UI", icon: "materialui" },
		],
	},
	{
		labelKey: "technologies.label.cool",
		items: [
			{ name: "Claude code", icon: "claude" },
			{ name: "Opencode", icon: "opencode" },
			{ name: "GSAP", icon: "gsap" },
			{ name: "Next.js", icon: "next" },
			{ name: "Astro", icon: "astro" },
			{ name: "Nx", icon: "nx" },
		],
	},
	{
		labelKey: "technologies.label.managing",
		items: [
			{ name: "Git", icon: "git" },
			{ name: "Vitest", icon: "vitest" },
			{ name: "Playwright", icon: "playwright" },
			{ name: "React Testing Library", icon: "react_testing_library" },
			{ name: "Nodejs", icon: "nodejs" },
			{ name: "ESLint", icon: "eslint" },
		],
	},
];

/** Every technology shown in the "See all" modal, grouped by section, in display order. */
export const TECHNOLOGY_SECTIONS: TechnologyGroup[] = [
	{
		labelKey: "technologies.section.core",
		items: [
			{ name: "Typescript", icon: "ts" },
			{ name: "React", icon: "react" },
			{ name: "Git", icon: "git" },
			{ name: "HTML 5", icon: "html5" },
			{ name: "CSS 3", icon: "css3" },
		],
	},
	{
		labelKey: "technologies.section.frontend",
		items: [
			{ name: "Next.js", icon: "next" },
			{ name: "Astro", icon: "astro" },
			{ name: "Tailwind CSS", icon: "tailwind" },
			{ name: "Javascript", icon: "js" },
			{ name: "Sass", icon: "sass" },
			{ name: "Shadcn UI", icon: "shadcn" },
			{ name: "Material UI", icon: "materialui" },
			{ name: "GSAP", icon: "gsap" },
			{ name: "Lenis", icon: "lenis" },
			{ name: "React Native", icon: "react" },
			{ name: "Gatsby", icon: "gatsby" },
			{ name: "Bootstrap", icon: "bootstrap" },
		],
	},
	{
		labelKey: "technologies.section.ai",
		items: [
			{ name: "Claude code", icon: "claude" },
			{ name: "Pi coding agent", icon: "pi" },
			{ name: "Opencode", icon: "opencode" },
		],
	},
	{
		labelKey: "technologies.section.stateData",
		items: [
			{ name: "Zod", icon: "zod" },
			{ name: "TanStack Query", icon: "react_query" },
			{ name: "Zustand", icon: "zustand" },
			{ name: "Redux", icon: "redux" },
		],
	},
	{
		labelKey: "technologies.section.testing",
		items: [
			{ name: "React Testing Library", icon: "react_testing_library" },
			{ name: "Playwright", icon: "playwright" },
			{ name: "Vitest", icon: "vitest" },
			{ name: "Jest", icon: "jest" },
			{ name: "Cypress", icon: "cypress" },
		],
	},
	{
		labelKey: "technologies.section.tools",
		items: [
			{ name: "Vite", icon: "vite" },
			{ name: "Nx", icon: "nx" },
			{ name: "ESLint", icon: "eslint" },
			{ name: "n8n", icon: "n8n" },
			{ name: "Gulp", icon: "gulp" },
		],
	},
	{
		labelKey: "technologies.section.backend",
		items: [
			{ name: "API", icon: "api" },
			{ name: "Nodejs", icon: "nodejs" },
			{ name: "Express", icon: "express" },
			{ name: "GraphQL", icon: "graphql" },
		],
	},
	{
		labelKey: "technologies.section.cms",
		items: [
			{ name: "Firebase", icon: "firebase" },
			{ name: "MongoDB", icon: "mongodb" },
			{ name: "Supabase", icon: "supabase" },
			{ name: "SQLite", icon: "sqlite" },
			{ name: "Contentful", icon: "contentful" },
			{ name: "Strapi", icon: "strapi" },
		],
	},
	{
		labelKey: "technologies.section.other",
		items: [
			{ name: "Handlebars", icon: "handlebars" },
			{ name: "jQuery", icon: "jquery" },
			{ name: "Zapier", icon: "zapier" },
			{ name: "Webflow", icon: "webflow" },
			{ name: "Azure DevOps", icon: "azure" },
		],
	},
];

export function techIconSrc(icon: string, variant: TechIconVariant): string {
	return `/icons/mono/${variant}/${icon}.svg`;
}

/** Case-insensitive substring match; empty or whitespace-only queries match everything. */
export function technologyMatches(name: string, query: string): boolean {
	const q = query.trim().toLowerCase();
	if (!q) return true;
	return name.toLowerCase().includes(q);
}

export type TechnologiesModalHandlers = {
	init: () => void;
	destroy: () => void;
	open: () => void;
	close: () => void;
	handleOutsideClick: (event: MouseEvent) => void;
	handleKeydown: (event: KeyboardEvent) => void;
	handleFilterInput: () => void;
	resetFilter: () => void;
};

/**
 * Wires the "All technologies" modal to its trigger button.
 * Generic dialog behaviour (open/close, Escape, overlay click, focus trap and
 * focus return) comes from `createModalHandlers`; this adds the text filter.
 */
export function createTechnologiesModalHandlers(
	modal: HTMLElement | string,
	trigger: HTMLElement | string,
): TechnologiesModalHandlers {
	const modalEl =
		typeof modal === "string"
			? document.querySelector<HTMLElement>(`#${modal}`)
			: modal;
	const filterInput = modalEl?.querySelector<HTMLInputElement>(
		"[data-modal-filter]",
	);
	const techItems =
		modalEl?.querySelectorAll<HTMLElement>("[data-tech-name]") ?? [];
	const techSections =
		modalEl?.querySelectorAll<HTMLElement>("[data-tech-section]") ?? [];

	function applyFilter(query: string) {
		for (const item of techItems) {
			const name = item.getAttribute("data-tech-name") ?? "";
			item.classList.toggle("hidden", !technologyMatches(name, query));
		}
		// Hide sections the filter emptied so headings never dangle alone.
		for (const section of techSections) {
			const hasVisibleItems = [
				...section.querySelectorAll<HTMLElement>("[data-tech-name]"),
			].some((item) => !item.classList.contains("hidden"));
			section.classList.toggle("hidden", !hasVisibleItems);
		}
	}

	function resetFilter() {
		if (filterInput) {
			filterInput.value = "";
			filterInput.dispatchEvent(new Event("input", { bubbles: true }));
		}
		applyFilter("");
	}

	function handleFilterInput() {
		applyFilter(filterInput?.value ?? "");
	}

	const base = createModalHandlers(
		modalEl ?? document.createElement("div"),
		trigger,
		{
			onClose: resetFilter,
		},
	);

	function init() {
		base.init();
		filterInput?.addEventListener("input", handleFilterInput);
	}

	function destroy() {
		base.destroy();
		filterInput?.removeEventListener("input", handleFilterInput);
	}

	return {
		init,
		destroy,
		open: base.open,
		close: base.close,
		handleOutsideClick: base.handleOutsideClick,
		handleKeydown: base.handleKeydown,
		handleFilterInput,
		resetFilter,
	};
}
