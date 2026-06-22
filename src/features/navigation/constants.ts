import type { Lang, ui } from "@features/i18n";

export interface NavItem {
	path: string;
	labelKey: keyof (typeof ui)[Lang];
	showInNav: boolean;
}

export const NAV_ITEMS: NavItem[] = [
	{ path: "/", labelKey: "nav.home", showInNav: true },
	{ path: "design-system", labelKey: "design-system.title", showInNav: true },
];

export const routes = {
	en: {
		"design-system": "design-system",
	},
	es: {
		"design-system": "sistema-de-diseno",
	},
};
