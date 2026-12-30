const POSITION_KEY = "scroll:position";
const RETURN_KEY = "scroll:return";

/** Restores the saved list position only when a back link armed it; always clears both keys. */
function restoreScroll(): void {
	const armed = sessionStorage.getItem(RETURN_KEY) !== null;
	const raw = sessionStorage.getItem(POSITION_KEY);
	sessionStorage.removeItem(RETURN_KEY);
	sessionStorage.removeItem(POSITION_KEY);
	const y = Number(raw);
	if (armed && raw !== null && Number.isFinite(y) && y > 0)
		window.scrollTo(0, y);
}

function onClick(event: MouseEvent) {
	// modified clicks open a new tab, which must not touch this tab's state
	if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
	const target = event.target as Element;
	if (target.closest("[data-scroll-save]"))
		sessionStorage.setItem(POSITION_KEY, String(window.scrollY));
	if (target.closest("[data-scroll-return]"))
		sessionStorage.setItem(RETURN_KEY, "1");
}

// a bfcache restore skips this script, so the saved position would be stale
function onPageShow(event: PageTransitionEvent) {
	if (event.persisted) sessionStorage.removeItem(POSITION_KEY);
}

/**
 * Marks the link that leaves a list with `data-scroll-save` and the link back
 * with `data-scroll-return`. Plain navigation (header, typed URL) starts at the top.
 * The saved position is consumed only on a page that can save one: the detail
 * page in between must not discard it before its back link arms the restore.
 */
export function initScrollMemory(): void {
	document.addEventListener("click", onClick);
	window.addEventListener("pageshow", onPageShow);
	if (document.querySelector("[data-scroll-save]")) restoreScroll();
}
