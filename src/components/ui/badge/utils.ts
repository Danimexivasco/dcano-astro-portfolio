import { classNames } from "src/utils/classNames";
import type { BadgeSize, BadgeVariant } from "./types";

/**
 * Generates Tailwind CSS classes for a badge component based on variant, size, and custom class.
 *
 * @param variant - The badge variant style (primary, muted). Defaults to "primary".
 * @param size - The badge size (sm, md). Defaults to "md".
 * @param className - Additional custom CSS classes to append. Defaults to empty string.
 * @returns A string of combined Tailwind CSS classes for the badge.
 *
 * @example
 * // Returns primary medium badge classes
 * getBadgeClasses();
 *
 * @example
 * // Returns muted small badge classes
 * getBadgeClasses("muted", "sm");
 *
 * @example
 * // Returns primary medium badge with custom class
 * getBadgeClasses("primary", "md", "w-full");
 */
export function getBadgeClasses(
	variant: BadgeVariant = "primary",
	size: BadgeSize = "md",
	className: string = "",
): string {
	const variantClasses: Record<BadgeVariant, string> = {
		primary: "text-primary",
		muted: "text-muted",
	};

	const sizeClasses: Record<BadgeSize, string> = {
		sm: "px-2.5 py-0.5 text-xs",
		md: "px-4 py-2 text-small",
	};

	const baseClasses =
		"inline-flex items-center font-mono uppercase tracking-widest rounded-full bg-bg-subtle squircle";

	return classNames(
		baseClasses,
		variantClasses[variant],
		sizeClasses[size],
		className,
	);
}
