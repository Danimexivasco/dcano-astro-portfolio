import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createToastHandlers } from "./utils";

describe("createToastHandlers", () => {
	let toast: HTMLDivElement;
	let message: HTMLSpanElement;

	beforeEach(() => {
		vi.useFakeTimers();
		toast = document.createElement("div");
		toast.dataset.visible = "false";
		message = document.createElement("span");
		message.setAttribute("data-toast-message", "");
		toast.appendChild(message);
		document.body.appendChild(toast);
	});

	afterEach(() => {
		vi.useRealTimers();
		document.body.removeChild(toast);
	});

	it("shows the message and makes the toast visible", () => {
		const { show } = createToastHandlers(toast);

		show("Copied");

		expect(message.textContent).toBe("Copied");
		expect(toast.dataset.visible).toBe("true");
	});

	it("hides automatically after the duration", () => {
		const { show } = createToastHandlers(toast, 1000);

		show("Copied");
		vi.advanceTimersByTime(999);
		expect(toast.dataset.visible).toBe("true");

		vi.advanceTimersByTime(1);
		expect(toast.dataset.visible).toBe("false");
	});

	it("restarts the timer when shown again", () => {
		const { show } = createToastHandlers(toast, 1000);

		show("First");
		vi.advanceTimersByTime(800);
		show("Second");
		vi.advanceTimersByTime(800);

		expect(message.textContent).toBe("Second");
		expect(toast.dataset.visible).toBe("true");
	});

	it("hide and destroy clear the pending timer", () => {
		const handlers = createToastHandlers(toast, 1000);

		handlers.show("Copied");
		handlers.hide();
		expect(toast.dataset.visible).toBe("false");

		handlers.show("Copied");
		handlers.destroy();
		vi.advanceTimersByTime(1000);
		expect(toast.dataset.visible).toBe("true");
	});
});
