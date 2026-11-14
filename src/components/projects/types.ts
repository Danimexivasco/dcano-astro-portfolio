import type { ProjectType } from "./constants";

export type ProjectListItem = {
	id: string;
	slug: string;
	projectType: ProjectType[];
	clientName: string;
	workingYears: string;
	headline: string;
	stack: string[];
	tags: string[];
	websiteUrl?: string;
	repoUrl?: string;
};

export type ProjectsFilterHandlers = {
	destroy: () => void;
	selectTag: (tag: string) => void;
	applyFilters: () => void;
};
