import { classNames } from "src/utils/classNames";

/**
 * Classes for a tooltip that sits above a `group` trigger and is revealed on
 * hover or keyboard focus. The trigger must carry the `group` class.
 *
 * `hidden md:block` keeps the tooltip out of layout below `md`: even an
 * `opacity-0` tooltip has a layout box, and on mobile the nowrap labels
 * overflowed the viewport, which made mobile browsers expand the layout
 * viewport and leave an unpainted strip at the right edge. From `md` up the
 * tooltip is displayed while idle (only invisible via `opacity-0`), so the
 * hover/focus reveal can still transition opacity and position.
 *
 * @param className - Extra classes appended to the tooltip.
 * @returns Combined Tailwind CSS classes.
 */
export function getTooltipClasses(className: string = ""): string {
	return classNames(
		"font-mono pointer-events-none absolute bottom-full left-1/2 mb-3 hidden md:block -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-lg bg-neutral-900 px-3 py-1.5 text-small text-white opacity-0 shadow-lg transition duration-200 ease-standard group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 dark:bg-neutral-100 dark:text-neutral-900",
		className,
	);
}
