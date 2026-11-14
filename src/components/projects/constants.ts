import type { Lang, ui } from "@features/i18n";

export const PROJECT_TYPES = [
	"gov",
	"b2b",
	"b2c",
	"saas",
	"bank",
	"ngo",
	"side-project",
	"startup",
	"open-source",
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];

export type FilterTagId = "all" | ProjectType;

export type TranslationKey = keyof (typeof ui)[Lang];

export type FilterTag = {
	id: FilterTagId;
	labelKey: TranslationKey;
};

export const FILTER_TAGS: FilterTag[] = [
	{ id: "all", labelKey: "projects.filter.all" },
	{ id: "gov", labelKey: "projects.filter.gov" },
	{ id: "startup", labelKey: "projects.filter.startup" },
	{ id: "saas", labelKey: "projects.filter.saas" },
	{ id: "b2b", labelKey: "projects.filter.b2b" },
	{ id: "b2c", labelKey: "projects.filter.b2c" },
	{ id: "bank", labelKey: "projects.filter.bank" },
	{ id: "ngo", labelKey: "projects.filter.ngo" },
	{ id: "open-source", labelKey: "projects.filter.openSource" },
	{ id: "side-project", labelKey: "projects.filter.sideProject" },
];

export const PROJECT_TYPE_LABEL_KEYS: Record<ProjectType, TranslationKey> = {
	gov: "projects.filter.gov",
	b2b: "projects.filter.b2b",
	b2c: "projects.filter.b2c",
	saas: "projects.filter.saas",
	bank: "projects.filter.bank",
	ngo: "projects.filter.ngo",
	"side-project": "projects.filter.sideProject",
	startup: "projects.filter.startup",
	"open-source": "projects.filter.openSource",
};
