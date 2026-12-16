import type { Lang } from "@features/i18n";

/** Copy that exists in every supported locale. */
export type LocalizedText = Record<Lang, string>;

export type TrajectoryItem = {
	/** Stable slug, used to build element ids (`trajectory-modal-{id}`). */
	id: string;
	/** Four-digit year the role started. */
	startYear: string;
	/** Four-digit year the role ended, or `null` when it is the current role. */
	endYear: string | null;
	role: LocalizedText;
	/** Proper noun, not translated. */
	company: string;
	summary: LocalizedText;
	/** Main tasks shown in the modal. */
	tasks: LocalizedText[];
};
