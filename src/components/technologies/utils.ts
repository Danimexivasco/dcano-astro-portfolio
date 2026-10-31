import { createModalHandlers } from "src/utils/modal";
import type { TechnologiesRowData, TechnologyItem } from "./types";

export type TechIconVariant = "light" | "dark";

export const TECHNOLOGIES_ROWS: TechnologiesRowData[] = [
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

/** Every technology shown in the "Unlock all" modal, in display order. */
export const ALL_TECHNOLOGIES: TechnologyItem[] = [
	{ name: "Typescript", icon: "ts" },
	{ name: "React", icon: "react" },
	{ name: "Claude code", icon: "claude" },
	{ name: "Opencode", icon: "opencode" },
	{ name: "Next.js", icon: "next" },
	{ name: "Astro", icon: "astro" },
	{ name: "Tailwind CSS", icon: "tailwind" },
	{ name: "Javascript", icon: "js" },
	{ name: "HTML 5", icon: "html5" },
	{ name: "CSS 3", icon: "css3" },
	{ name: "Sass", icon: "sass" },
	{ name: "Git", icon: "git" },
	{ name: "Vite", icon: "vite" },
	{ name: "Zod", icon: "zod" },
	{ name: "TanStack Query", icon: "react_query" },
	{ name: "Zustand", icon: "zustand" },
	{ name: "API", icon: "api" },
	{ name: "Nx", icon: "nx" },
	{ name: "Shadcn UI", icon: "shadcn" },
	{ name: "Material UI", icon: "materialui" },
	{ name: "React Testing Library", icon: "react_testing_library" },
	{ name: "Cypress", icon: "cypress" },
	{ name: "Playwright", icon: "playwright" },
	{ name: "Vitest", icon: "vitest" },
	{ name: "Nodejs", icon: "nodejs" },
	{ name: "Express", icon: "express" },
	{ name: "Firebase", icon: "firebase" },
	{ name: "MongoDB", icon: "mongodb" },
	{ name: "Supabase", icon: "supabase" },
	{ name: "GSAP", icon: "gsap" },
	{ name: "Lenis", icon: "lenis" },
	{ name: "GraphQL", icon: "graphql" },
	{ name: "React Native", icon: "react" },
	{ name: "ESLint", icon: "eslint" },
	{ name: "Contentful", icon: "contentful" },
	{ name: "Gatsby", icon: "gatsby" },
	{ name: "Gulp", icon: "gulp" },
	{ name: "Handlebars", icon: "handlebars" },
	{ name: "jQuery", icon: "jquery" },
	{ name: "Bootstrap", icon: "bootstrap" },
	{ name: "Redux", icon: "redux" },
	{ name: "Strapi", icon: "strapi" },
	{ name: "Zapier", icon: "zapier" },
	{ name: "Webflow", icon: "webflow" },
	{ name: "Azure DevOps", icon: "azure" },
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

	function applyFilter(query: string) {
		for (const item of techItems) {
			const name = item.getAttribute("data-tech-name") ?? "";
			item.classList.toggle("hidden", !technologyMatches(name, query));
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
