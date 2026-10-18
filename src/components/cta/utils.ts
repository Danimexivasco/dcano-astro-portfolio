import { classNames } from "src/utils/classNames";

export const CALENDLY_URL = "https://calendly.com/dcanodev";

/**
 * Generates Tailwind CSS classes for the CTA card container.
 *
 * @param className - Additional custom CSS classes to append. Defaults to empty string.
 * @returns A string of combined Tailwind CSS classes for the card.
 *
 * @example
 * // Returns the default card classes
 * getCtaCardClasses();
 *
 * @example
 * // Returns card classes with a custom max width
 * getCtaCardClasses("max-w-2xl");
 */
export function getCtaCardClasses(className: string = ""): string {
	const baseClasses =
		"flex w-full max-w-5xl flex-col items-center gap-6 rounded-2xl squircle bg-bg p-8 text-center shadow-lg dark:bg-bg-subtle md:p-16";

	return classNames(baseClasses, className);
}
