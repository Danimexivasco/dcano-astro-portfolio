import { classNames } from "src/utils/classNames";

/**
 * Classes for a tooltip that sits above a `group` trigger and is revealed on
 * hover or keyboard focus, or while the trigger carries `data-open` (set by
 * `toggleTooltipOnTap` on touch/click). The trigger must carry the `group`
 * class.
 *
 * `hidden md:block` keeps the tooltip out of layout below `md`: even an
 * `opacity-0` tooltip has a layout box, and on mobile the nowrap labels
 * overflowed the viewport, which made mobile browsers expand the layout
 * viewport and leave an unpainted strip at the right edge. Below `md` the
 * tooltip only displays while `data-open` is set; `max-md:max-w-48` plus the
 * `data-open` wrap keeps long labels from poking out of the viewport. From
 * `md` up the tooltip is displayed while idle (only invisible via
 * `opacity-0`), so the hover/focus reveal can still transition opacity and
 * position.
 *
 * @param className - Extra classes appended to the tooltip.
 * @returns Combined Tailwind CSS classes.
 */
export function getTooltipClasses(className: string = ""): string {
	return classNames(
		"font-mono pointer-events-none absolute bottom-full left-1/2 mb-3 hidden group-data-[open]:block max-md:max-w-48 md:block -translate-x-1/2 translate-y-1 whitespace-nowrap group-data-[open]:whitespace-normal md:group-data-[open]:whitespace-nowrap rounded-lg bg-neutral-900 px-3 py-1.5 text-small text-white opacity-0 shadow-lg transition duration-200 ease-standard group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 group-data-[open]:translate-y-0 group-data-[open]:opacity-100 dark:bg-neutral-100 dark:text-neutral-900",
		className,
	);
}

const MD_QUERY = "(min-width: 48rem)"; // Tailwind `md` breakpoint
const VIEWPORT_MARGIN = 16;

/**
 * Click handler that toggles the tooltip of a `data-tooltip-trigger` group on
 * touch/click: tapping a trigger sets `data-open` (opening one closes the
 * previous one), tapping again or anywhere else closes it. The CSS handles
 * the reveal, so desktop hover/focus behaviour is untouched.
 *
 * Register once per page: `document.addEventListener("click", toggleTooltipOnTap)`.
 *
 * @param event - The delegated `click` event.
 */
export function toggleTooltipOnTap(event: Event): void {
	const trigger =
		event.target instanceof Element
			? event.target.closest("[data-tooltip-trigger]")
			: null;
	const wasOpen = trigger?.hasAttribute("data-open") ?? false;

	closeOpenTooltips();

	if (!trigger || wasOpen) return;
	trigger.setAttribute("data-open", "");
	clampTooltip(trigger.querySelector<HTMLElement>("[data-tooltip]"));
}

/**
 * Closes every open tap tooltip and clears its clamp margin. Also bound to
 * `scroll` by TechIcon.astro: a scrolling finger never fires `click`, so
 * without it an open tooltip would linger while the page moves under it.
 */
export function closeOpenTooltips(): void {
	for (const openTrigger of document.querySelectorAll(
		"[data-tooltip-trigger][data-open]",
	)) {
		openTrigger.removeAttribute("data-open");
		openTrigger
			.querySelector<HTMLElement>("[data-tooltip]")
			?.removeAttribute("style");
	}
}

/**
 * Nudges a just-opened mobile tooltip back inside the viewport: edge-column
 * icons sit close to the screen edge, so a centered label can poke out of it
 * (right-edge overflow re-opens the layout-viewport bug described in
 * `getTooltipClasses`). Shifts with an inline margin, cleared again on close.
 * Desktop (md+) keeps the plain centered position.
 *
 * @param tooltip - The opened tooltip element, or null when absent.
 */
function clampTooltip(tooltip: HTMLElement | null): void {
	if (!tooltip || window.matchMedia(MD_QUERY).matches) return;
	const { left, right } = tooltip.getBoundingClientRect();
	const shift =
		left < VIEWPORT_MARGIN
			? VIEWPORT_MARGIN - left
			: right > window.innerWidth - VIEWPORT_MARGIN
				? window.innerWidth - VIEWPORT_MARGIN - right
				: 0;
	if (shift !== 0) tooltip.style.marginLeft = `${shift}px`;
}
