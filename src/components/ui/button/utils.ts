import { classNames } from "src/utils/classNames";
import type { ButtonSize, ButtonVariant } from "./types";

export type Props = {
	variant?: ButtonVariant;
	size?: ButtonSize;
	disabled?: boolean;
	class?: string;
	as?: "button" | "a";
	href?: string;
} & Record<string, unknown>;

/**
 * Generates Tailwind CSS classes for a button component based on variant, size, and custom class.
 *
 * @param variant - The button variant style (primary, secondary, inverted, outlined, outlined-neutral).
 *                   Defaults to "primary".
 * @param size - The button size (sm, md, lg). Defaults to "md".
 * @param className - Additional custom CSS classes to append. Defaults to empty string.
 * @returns A string of combined Tailwind CSS classes for the button.
 *
 * @example
 * // Returns primary medium button classes
 * getButtonClasses();
 *
 * @example
 * // Returns large outlined button classes
 * getButtonClasses("outlined", "lg");
 *
 * @example
 * // Returns primary small button with custom class
 * getButtonClasses("primary", "sm", "w-full");
 */
export function getButtonClasses(
	variant: ButtonVariant = "primary",
	size: ButtonSize = "md",
	className: string = "",
): string {
	const variantClasses: Record<ButtonVariant, string> = {
		primary:
			"bg-primary text-bg border border-transparent hover:bg-primary-hover",
		secondary:
			"bg-bg-subtle text-primary border border-transparent hover:text-primary-hover",
		inverted: "bg-text text-bg border border-transparent hover:opacity-90",
		outlined:
			"bg-transparent text-primary border border-primary hover:bg-primary hover:text-bg",
		"outlined-neutral":
			"bg-transparent text-text-muted border border-border hover:border-text hover:text-text",
		ghost: "bg-transparent hover:bg-bg-subtle",
		bare: "bg-transparent",
	};

	const sizeClasses: Record<ButtonSize, string> = {
		xs: "px-1 py-0.5 text-xs",
		sm: "px-3 py-1.5 text-small",
		md: "px-4 py-2 text-base",
		lg: "px-6 py-3 text-lg",
	};

	const baseClasses =
		"inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 ease-[var(--ease-standard)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

	return classNames(
		baseClasses,
		variantClasses[variant],
		sizeClasses[size],
		className,
	);
}
