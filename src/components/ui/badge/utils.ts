import { classNames } from "src/utils/classNames";
import type { BadgeCasing, BadgeSize, BadgeVariant } from "./types";

/**
 * Generates Tailwind CSS classes for a badge component based on variant, size, and custom class.
 *
 * @param variant - The badge variant style (primary, muted). Defaults to "primary".
 * @param size - The badge size (sm, md). Defaults to "md".
 * @param className - Additional custom CSS classes to append. Defaults to empty string.
 * @param casing - Text casing style (uppercase, normal). Defaults to "uppercase".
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
	casing: BadgeCasing = "uppercase",
): string {
	const variantClasses: Record<BadgeVariant, string> = {
		primary: "text-primary",
		muted: "text-muted",
		accent: "text-accent dark:text-accent-green",
	};

	const sizeClasses: Record<BadgeSize, string> = {
		sm: "px-2.5 py-1 text-xs rounded-md!",
		md: "px-4 py-2 text-small",
	};

	const casingClasses: Record<BadgeCasing, string> = {
		uppercase: "uppercase tracking-widest",
		normal: "",
	};

	const baseClasses =
		"inline-flex items-center font-mono rounded-xl bg-bg-subtle squircle";

	return classNames(
		baseClasses,
		variantClasses[variant],
		sizeClasses[size],
		casingClasses[casing],
		className,
	);
}
