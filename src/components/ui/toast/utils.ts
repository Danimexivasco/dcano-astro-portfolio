import type { ToastController } from "./types";

export const TOAST_DURATION_MS = 3000;

/**
 * Controls a Toast rendered with `data-toast` and a `[data-toast-message]` child.
 * Showing a message sets `data-visible="true"` and restarts the auto-hide timer.
 *
 * @param toast - The root element rendered by Toast.astro.
 * @param duration - Milliseconds the toast stays visible. Defaults to TOAST_DURATION_MS.
 * @returns Controller with show, hide and destroy.
 */
export function createToastHandlers(
	toast: HTMLElement,
	duration: number = TOAST_DURATION_MS,
): ToastController {
	let timer: ReturnType<typeof setTimeout> | undefined;

	function hide() {
		clearTimeout(timer);
		toast.dataset.visible = "false";
	}

	function show(message: string) {
		const messageEl = toast.querySelector("[data-toast-message]");
		if (messageEl) messageEl.textContent = message;
		toast.dataset.visible = "true";
		clearTimeout(timer);
		timer = setTimeout(hide, duration);
	}

	function destroy() {
		clearTimeout(timer);
	}

	return { show, hide, destroy };
}
