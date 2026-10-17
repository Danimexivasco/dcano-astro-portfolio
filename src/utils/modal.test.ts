import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createModalHandlers } from "./modal";
import { isScrollLocked, unlockScroll } from "./scrollLock";

describe("createModalHandlers", () => {
	let modal: HTMLDivElement;
	let trigger: HTMLButtonElement;
	let closeButton: HTMLButtonElement;
	let onClose: ReturnType<typeof vi.fn>;

	beforeEach(() => {
		trigger = document.createElement("button");
		trigger.id = "modal-trigger";
		trigger.setAttribute("aria-expanded", "false");
		document.body.appendChild(trigger);

		modal = document.createElement("div");
		modal.id = "generic-modal";
		modal.classList.add("hidden");
		modal.setAttribute("data-open", "false");

		const panel = document.createElement("div");
		panel.setAttribute("data-modal-panel", "");
		closeButton = document.createElement("button");
		closeButton.setAttribute("data-modal-close", "");
		panel.appendChild(closeButton);
		modal.appendChild(panel);
		document.body.appendChild(modal);

		onClose = vi.fn();
	});

	afterEach(() => {
		modal.remove();
		trigger.remove();
		while (isScrollLocked()) unlockScroll();
	});

	it("opens from the trigger and syncs aria-expanded and body scroll lock", () => {
		const handlers = createModalHandlers(modal, trigger);
		handlers.init();

		trigger.click();

		expect(handlers.isOpen()).toBe(true);
		expect(modal.classList.contains("flex")).toBe(true);
		expect(trigger.getAttribute("aria-expanded")).toBe("true");
		expect(isScrollLocked()).toBe(true);
		expect(document.activeElement).toBe(closeButton);
		handlers.destroy();
	});

	it("closes via the close button, runs onClose and returns focus to the trigger", () => {
		const handlers = createModalHandlers(modal, trigger, { onClose });
		handlers.init();
		trigger.click();

		closeButton.click();

		expect(handlers.isOpen()).toBe(false);
		expect(modal.classList.contains("hidden")).toBe(true);
		expect(trigger.getAttribute("aria-expanded")).toBe("false");
		expect(onClose).toHaveBeenCalledTimes(1);
		expect(document.activeElement).toBe(trigger);
		handlers.destroy();
	});

	it("closes on Escape", () => {
		const handlers = createModalHandlers(modal, trigger);
		handlers.init();
		trigger.click();

		document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

		expect(handlers.isOpen()).toBe(false);
		handlers.destroy();
	});

	it("ignores Escape while closed", () => {
		const handlers = createModalHandlers(modal, trigger, { onClose });
		handlers.init();

		document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

		expect(onClose).not.toHaveBeenCalled();
		handlers.destroy();
	});
});
