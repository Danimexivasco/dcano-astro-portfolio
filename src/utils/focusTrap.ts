const FOCUSABLE_SELECTOR =
	'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** All Tab-reachable elements inside a container, in DOM order. */
export function getFocusableWithin(container: HTMLElement): HTMLElement[] {
	return Array.from(
		container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
	).filter((el) => el.checkVisibility() && !el.closest("[hidden]"));
}

/**
 * Keeps Tab/Shift+Tab focus inside a dialog container while it is open.
 * Wraps focus at the first/last focusable element (or pulls focus back in
 * when it currently sits outside the dialog).
 *
 * @returns `true` when the event was handled (focus was moved and default prevented).
 */
export function trapFocusTab(
	event: KeyboardEvent,
	container: HTMLElement,
): boolean {
	if (event.key !== "Tab") return false;

	const focusable = getFocusableWithin(container);
	if (focusable.length === 0) return false;

	const first = focusable[0];
	const last = focusable[focusable.length - 1];
	const active = document.activeElement;
	const isOutside =
		!(active instanceof HTMLElement) || !container.contains(active);

	if (event.shiftKey) {
		if (active === first || isOutside) {
			event.preventDefault();
			last.focus();
			return true;
		}
		return false;
	}

	if (active === last || isOutside) {
		event.preventDefault();
		first.focus();
		return true;
	}

	return false;
}
