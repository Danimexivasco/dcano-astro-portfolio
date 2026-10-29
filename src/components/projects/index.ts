export type { CompanyType, FilterTag, FilterTagId } from "./constants";
export {
	COMPANY_TYPE_LABEL_KEYS,
	COMPANY_TYPES,
	FILTER_TAGS,
} from "./constants";
export { default as ProjectCard } from "./ProjectCard.astro";
export { default as ProjectsFilter } from "./ProjectsFilter.astro";
export { default as ProjectsSection } from "./ProjectsSection.astro";
export type {
	ProjectListItem,
	ProjectsFilterHandlers,
} from "./types";
export {
	cardMatches,
	createProjectsFilterHandlers,
	formatInlineMarkdown,
	formatShowingCount,
	getProjectHref,
	getStackPreview,
	normalizeText,
} from "./utils";
