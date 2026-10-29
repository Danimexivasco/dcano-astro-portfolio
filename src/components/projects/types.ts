import type { CompanyType } from "./constants";

export type ProjectListItem = {
	id: string;
	slug: string;
	companyType: CompanyType;
	companyName: string;
	workingYears: string;
	headline: string;
	highlightedTasks: string[];
	stack: string[];
	logoLight: string;
	logoDark: string;
	websiteUrl?: string;
};

export type ProjectsFilterHandlers = {
	destroy: () => void;
	selectTag: (tag: string) => void;
	applyFilters: () => void;
};
