let lockCount = 0;
let savedScrollY = 0;

/**
 * Locks page scrolling. Uses the `position: fixed` body technique because
 * `overflow: hidden` alone does not stop touch scrolling on iOS Safari.
 * The current scroll offset is kept via a negative `top`, so nothing jumps.
 * Calls are reference-counted: each `lockScroll` needs one `unlockScroll`.
 */
export function lockScroll(): void {
	if (lockCount === 0) {
		savedScrollY = window.scrollY;
		const { body, documentElement } = document;
		body.style.position = "fixed";
		body.style.top = `-${savedScrollY}px`;
		body.style.left = "0";
		body.style.right = "0";
		body.style.width = "100%";
		body.style.overflow = "hidden";
		documentElement.classList.add("scroll-locked");
	}
	lockCount++;
}

/**
 * Releases one lock. When the last lock is released the original scroll
 * position is restored. `behavior: "instant"` bypasses `scroll-behavior: smooth`
 * on <html>, which would otherwise animate the restore.
 */
export function unlockScroll(): void {
	if (lockCount === 0) return;
	lockCount--;
	if (lockCount > 0) return;

	const { body, documentElement } = document;
	body.style.position = "";
	body.style.top = "";
	body.style.left = "";
	body.style.right = "";
	body.style.width = "";
	body.style.overflow = "";
	documentElement.classList.remove("scroll-locked");
	window.scrollTo({ top: savedScrollY, behavior: "instant" });
}

/** True while at least one lock is held. */
export function isScrollLocked(): boolean {
	return lockCount > 0;
}
