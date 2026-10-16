import { trapFocusTab } from "src/utils/focusTrap";
import type { TechnologiesRowData, TechnologyItem } from "./types";

// TODO: swap these colored icons for monocolor versions from a dedicated folder (this section only).

export const TECH_ICON_BASE_PATH = "/icons";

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

export function techIconSrc(icon: string): string {
	return `${TECH_ICON_BASE_PATH}/${icon}.svg`;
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
 * Wires a modal dialog to its trigger button.
 * Closes on overlay click, close button click and Escape; traps Tab focus
 * inside the panel while open; returns focus to the trigger on close.
 */
export function createTechnologiesModalHandlers(
	modal: HTMLElement | string,
	trigger: HTMLElement | string,
): TechnologiesModalHandlers {
	const modalEl =
		typeof modal === "string"
			? document.querySelector<HTMLElement>(`#${modal}`)
			: modal;
	const triggerEl =
		typeof trigger === "string"
			? document.querySelector<HTMLElement>(`#${trigger}`)
			: trigger;
	const panel = modalEl?.querySelector<HTMLElement>("[data-modal-panel]");
	const closeButtons =
		modalEl?.querySelectorAll<HTMLElement>("[data-modal-close]") ?? [];
	const filterInput = modalEl?.querySelector<HTMLInputElement>(
		"[data-modal-filter]",
	);
	const techItems =
		modalEl?.querySelectorAll<HTMLElement>("[data-tech-name]") ?? [];

	function isOpen() {
		return modalEl?.getAttribute("data-open") === "true";
	}

	function open() {
		if (!modalEl) return;
		modalEl.setAttribute("data-open", "true");
		modalEl.classList.remove("hidden");
		modalEl.classList.add("flex");
		triggerEl?.setAttribute("aria-expanded", "true");
		document.body.classList.add("overflow-hidden");
		const firstClose = closeButtons[0];
		firstClose?.focus();
	}

	function close() {
		if (!modalEl || !isOpen()) return;
		modalEl.setAttribute("data-open", "false");
		modalEl.classList.remove("flex");
		modalEl.classList.add("hidden");
		triggerEl?.setAttribute("aria-expanded", "false");
		document.body.classList.remove("overflow-hidden");
		resetFilter();
		triggerEl?.focus();
	}

	function handleOutsideClick(event: MouseEvent) {
		const target = event.target as Node | null;
		if (!isOpen() || !target || !panel) return;
		if (!panel.contains(target)) {
			close();
		}
	}

	function handleKeydown(event: KeyboardEvent) {
		if (!isOpen()) return;
		if (event.key === "Escape") {
			event.preventDefault();
			close();
			return;
		}
		if (panel) {
			trapFocusTab(event, panel);
		}
	}

	function applyFilter(query: string) {
		for (const item of techItems) {
			const name = item.getAttribute("data-tech-name") ?? "";
			item.classList.toggle("hidden", !technologyMatches(name, query));
		}
	}

	function handleFilterInput() {
		applyFilter(filterInput?.value ?? "");
	}

	function resetFilter() {
		if (filterInput) filterInput.value = "";
		applyFilter("");
	}

	function onTriggerClick() {
		open();
	}

	function onCloseClick() {
		close();
	}

	function init() {
		triggerEl?.addEventListener("click", onTriggerClick);
		modalEl?.addEventListener("click", handleOutsideClick);
		document.addEventListener("keydown", handleKeydown);
		filterInput?.addEventListener("input", handleFilterInput);
		closeButtons.forEach((button) => {
			button.addEventListener("click", onCloseClick);
		});
	}

	function destroy() {
		triggerEl?.removeEventListener("click", onTriggerClick);
		modalEl?.removeEventListener("click", handleOutsideClick);
		document.removeEventListener("keydown", handleKeydown);
		filterInput?.removeEventListener("input", handleFilterInput);
		closeButtons.forEach((button) => {
			button.removeEventListener("click", onCloseClick);
		});
	}

	return {
		init,
		destroy,
		open,
		close,
		handleOutsideClick,
		handleKeydown,
		handleFilterInput,
		resetFilter,
	};
}
