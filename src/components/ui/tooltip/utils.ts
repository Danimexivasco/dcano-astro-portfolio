import { classNames } from "src/utils/classNames";

/**
 * Classes for a tooltip that sits above a `group` trigger and is revealed on
 * hover or keyboard focus. The trigger must carry the `group` class.
 *
 * @param className - Extra classes appended to the tooltip.
 * @returns Combined Tailwind CSS classes.
 */
export function getTooltipClasses(className: string = ""): string {
	return classNames(
		"font-mono pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-lg bg-neutral-900 px-3 py-1.5 text-small text-white opacity-0 shadow-lg transition duration-200 ease-standard group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 dark:bg-neutral-100 dark:text-neutral-900",
		className,
	);
}
