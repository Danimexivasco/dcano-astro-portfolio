/** One entry of the reading list shown in the readings modal on the about pages. */
export type ReadingBook = {
	title: string;
	author: string;
	/** Flagged with the accent color as "currently reading". */
	reading?: boolean;
	/** Nested volumes, e.g. the books of a trilogy. */
	series?: { title: string; reading?: boolean }[];
};
