import { trapFocusTab } from "./focusTrap";

export type ModalHandlers = {
	init: () => void;
	destroy: () => void;
	open: () => void;
	close: () => void;
	isOpen: () => boolean;
	handleOutsideClick: (event: MouseEvent) => void;
	handleKeydown: (event: KeyboardEvent) => void;
};

export type ModalHandlerOptions = {
	/** Extra hook run after the modal closes, before focus returns to the trigger. */
	onClose?: () => void;
};

/**
 * Wires a dialog to its trigger element.
 * Closes on overlay click, `[data-modal-close]` click and Escape; traps Tab
 * focus inside `[data-modal-panel]` while open; locks body scroll; syncs
 * `aria-expanded` on the trigger and returns focus to it on close.
 */
export function createModalHandlers(
	modal: HTMLElement | string,
	trigger: HTMLElement | string,
	options: ModalHandlerOptions = {},
): ModalHandlers {
	const modalEl =
		typeof modal === "string"
			? document.querySelector<HTMLElement>(`#${modal}`)
			: modal;
	const triggerEl =
		typeof trigger === "string"
			? document.querySelector<HTMLElement>(`#${trigger}`)
			: trigger;
	const panel = modalEl?.querySelector<HTMLElement>("[data-modal-panel]");
	const closeButtons =
		modalEl?.querySelectorAll<HTMLElement>("[data-modal-close]") ?? [];

	function isOpen() {
		return modalEl?.getAttribute("data-open") === "true";
	}

	function open() {
		if (!modalEl) return;
		modalEl.setAttribute("data-open", "true");
		modalEl.classList.remove("hidden");
		modalEl.classList.add("flex");
		triggerEl?.setAttribute("aria-expanded", "true");
		document.body.classList.add("overflow-hidden");
		closeButtons[0]?.focus();
	}

	function close() {
		if (!modalEl || !isOpen()) return;
		modalEl.setAttribute("data-open", "false");
		modalEl.classList.remove("flex");
		modalEl.classList.add("hidden");
		triggerEl?.setAttribute("aria-expanded", "false");
		document.body.classList.remove("overflow-hidden");
		options.onClose?.();
		triggerEl?.focus();
	}

	function handleOutsideClick(event: MouseEvent) {
		const target = event.target as Node | null;
		if (!isOpen() || !target || !panel) return;
		if (!panel.contains(target)) {
			close();
		}
	}

	function handleKeydown(event: KeyboardEvent) {
		if (!isOpen()) return;
		if (event.key === "Escape") {
			event.preventDefault();
			close();
			return;
		}
		if (panel) {
			trapFocusTab(event, panel);
		}
	}

	function onTriggerClick() {
		open();
	}

	function onCloseClick() {
		close();
	}

	function init() {
		triggerEl?.addEventListener("click", onTriggerClick);
		modalEl?.addEventListener("click", handleOutsideClick);
		document.addEventListener("keydown", handleKeydown);
		closeButtons.forEach((button) => {
			button.addEventListener("click", onCloseClick);
		});
	}

	function destroy() {
		triggerEl?.removeEventListener("click", onTriggerClick);
		modalEl?.removeEventListener("click", handleOutsideClick);
		document.removeEventListener("keydown", handleKeydown);
		closeButtons.forEach((button) => {
			button.removeEventListener("click", onCloseClick);
		});
	}

	return {
		init,
		destroy,
		open,
		close,
		isOpen,
		handleOutsideClick,
		handleKeydown,
	};
}
