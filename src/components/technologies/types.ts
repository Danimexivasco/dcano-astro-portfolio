import type { ui } from "@features/i18n";

export type TechnologyItem = {
	/** Display name, shown in the tooltip and modal badges. */
	name: string;
	/** Icon file name inside public/icons, without the .svg extension. */
	icon: string;
};

export type TechnologiesRowData = {
	/** i18n key for the row label (see src/features/i18n/ui.ts). */
	labelKey: keyof (typeof ui)["en"];
	items: TechnologyItem[];
};
