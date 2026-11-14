import type { Lang, ui } from "@features/i18n";

export interface NavItem {
	path: string;
	labelKey: keyof (typeof ui)[Lang];
	showInNav: boolean;
}

export const NAV_ITEMS: NavItem[] = [
	{ path: "/", labelKey: "nav.home", showInNav: true },
	{ path: "projects", labelKey: "nav.projects", showInNav: true },
	{ path: "about", labelKey: "nav.about", showInNav: true },
	{
		path: "design-system",
		labelKey: "design-system.title",
		showInNav: import.meta.env.DEV,
	},
];

export const routes = {
	en: {
		"design-system": "design-system",
		about: "about",
		projects: "projects",
	},
	es: {
		"design-system": "sistema-de-diseno",
		about: "sobre-mi",
		projects: "proyectos",
	},
};
