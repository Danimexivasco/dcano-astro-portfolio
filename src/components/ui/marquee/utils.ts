import { classNames } from "src/utils/classNames";

export const DEFAULT_ROW_SPEED = 40;

/**
 * Resolves the scroll speed of a marquee row in pixels per second.
 *
 * @param speed - Requested speed in pixels per second. Non-positive or missing values fall back to the default.
 * @returns The effective speed in pixels per second.
 */
export function resolveRowSpeed(speed?: number): number {
	if (typeof speed === "number" && Number.isFinite(speed) && speed > 0) {
		return speed;
	}

	return DEFAULT_ROW_SPEED;
}

/**
 * Generates Tailwind CSS classes for a marquee item card.
 *
 * @param className - Additional custom CSS classes to append. Defaults to empty string.
 * @returns A string of combined Tailwind CSS classes for the marquee item card.
 */
export function getMarqueeItemClasses(className: string = ""): string {
	const baseClasses =
		"group flex h-28 w-max shrink-0 items-center justify-center rounded-2xl bg-bg-subtle px-8 md:h-36 md:px-12 will-change-transform";

	return classNames(baseClasses, className);
}

/**
 * Generates Tailwind CSS classes for a marquee item label placeholder.
 *
 * @param className - Additional custom CSS classes to append. Defaults to empty string.
 * @returns A string of combined Tailwind CSS classes for the placeholder label.
 */
export function getMarqueeItemLabelClasses(className: string = ""): string {
	const baseClasses =
		"font-mono text-small uppercase tracking-widest text-muted select-none";

	return classNames(baseClasses, className);
}

/**
 * Generates Tailwind CSS classes for one marquee set (the half of the track
 * that gets duplicated for the seamless loop). Trailing padding matches the
 * item gap so the loop seam is invisible.
 *
 * @param className - Additional custom CSS classes to append. Defaults to empty string.
 * @returns A string of combined Tailwind CSS classes for a marquee set.
 */
export function getMarqueeSetClasses(className: string = ""): string {
	const baseClasses = "flex shrink-0 gap-4 pr-4 md:gap-[18px] md:pr-[18px]";

	return classNames(baseClasses, className);
}
