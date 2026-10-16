import { classNames } from "src/utils/classNames";

/**
 * Generates Tailwind CSS classes for the page content container.
 * Constrains content to the shared max width and applies the horizontal gutter.
 *
 * Note: classes are merged as a string, so overriding `max-w-*` via `className`
 * is not reliable (CSS source order decides, not attribute order).
 *
 * @param className - Additional custom CSS classes to append. Defaults to empty string.
 * @returns A string of combined Tailwind CSS classes for the container.
 *
 * @example
 * // Returns the base container classes
 * getContainerClasses();
 *
 * @example
 * // Returns the base container classes with extra layout classes
 * getContainerClasses("flex flex-col gap-4");
 */
export function getContainerClasses(className: string = ""): string {
	const baseClasses = "w-full max-w-7xl mx-auto px-horizontal";

	return classNames(baseClasses, className);
}
