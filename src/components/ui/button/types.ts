export type Props = {
	variant?: ButtonVariant;
	size?: ButtonSize;
	disabled?: boolean;
	class?: string;
	as?: "button" | "a";
	href?: string;
} & Record<string, unknown>;

export type ButtonVariant =
	| "primary"
	| "secondary"
	| "inverted"
	| "outlined"
	| "outlined-neutral";

export type ButtonSize = "xs" | "sm" | "md" | "lg";
