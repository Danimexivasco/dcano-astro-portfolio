export type { FilterTag, FilterTagId, ProjectType } from "./constants";
export {
	FILTER_TAGS,
	PROJECT_TYPE_LABEL_KEYS,
	PROJECT_TYPES,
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
	findTechIcon,
	formatShowingCount,
	getProjectHref,
	normalizeText,
} from "./utils";
