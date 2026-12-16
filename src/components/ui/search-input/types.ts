export interface SearchInputProps {
	id?: string;
	name?: string;
	value?: string;
	placeholder?: string;
	ariaLabel?: string;
	clearLabel?: string;
	class?: string;
	[key: string]: unknown;
}

export type SearchInputHandlers = {
	clear: () => void;
	destroy: () => void;
};
