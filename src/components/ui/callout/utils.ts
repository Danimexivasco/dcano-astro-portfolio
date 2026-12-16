import { classNames } from "src/utils/classNames";
import type { CalloutVariant } from "./types";

/**
 * Generates Tailwind CSS classes for a callout component based on variant and custom class.
 *
 * @param variant - The callout variant style (warning). Defaults to "warning".
 * @param className - Additional custom CSS classes to append. Defaults to empty string.
 * @returns A string of combined Tailwind CSS classes for the callout.
 *
 * @example
 * // Returns warning callout classes
 * getCalloutClasses();
 *
 * @example
 * // Returns warning callout with custom class
 * getCalloutClasses("warning", "w-full");
 */
export function getCalloutClasses(
	variant: CalloutVariant = "warning",
	className: string = "",
): string {
	const variantClasses: Record<CalloutVariant, string> = {
		warning: "border-amber-500/70",
	};

	const baseClasses =
		"flex gap-3 rounded-xl border-l-4 bg-bg-subtle px-4 py-3 text-small";

	return classNames(baseClasses, variantClasses[variant], className);
}
