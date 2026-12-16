import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isScrollLocked, lockScroll, unlockScroll } from "./scrollLock";

describe("scrollLock", () => {
	let scrollToSpy: ReturnType<typeof vi.fn>;

	beforeEach(() => {
		scrollToSpy = vi.fn();
		window.scrollTo = scrollToSpy as unknown as typeof window.scrollTo;
		Object.defineProperty(window, "scrollY", {
			value: 240,
			configurable: true,
		});
	});

	afterEach(() => {
		// Release any leaked locks so tests stay isolated.
		while (isScrollLocked()) unlockScroll();
		scrollToSpy.mockClear();
	});

	it("fixes the body at the current scroll offset", () => {
		lockScroll();

		expect(isScrollLocked()).toBe(true);
		expect(document.body.style.position).toBe("fixed");
		expect(document.body.style.top).toBe("-240px");
		expect(document.body.style.width).toBe("100%");
		expect(document.documentElement.classList.contains("scroll-locked")).toBe(
			true,
		);
	});

	it("clears styles and restores the scroll position on unlock", () => {
		lockScroll();
		unlockScroll();

		expect(isScrollLocked()).toBe(false);
		expect(document.body.style.position).toBe("");
		expect(document.body.style.top).toBe("");
		expect(document.documentElement.classList.contains("scroll-locked")).toBe(
			false,
		);
		expect(scrollToSpy).toHaveBeenCalledWith({ top: 240, behavior: "instant" });
	});

	it("is reference-counted: stays locked until every lock is released", () => {
		lockScroll();
		lockScroll();

		unlockScroll();
		expect(isScrollLocked()).toBe(true);
		expect(document.body.style.position).toBe("fixed");
		expect(scrollToSpy).not.toHaveBeenCalled();

		unlockScroll();
		expect(isScrollLocked()).toBe(false);
		expect(scrollToSpy).toHaveBeenCalledTimes(1);
	});

	it("ignores unlock calls when nothing is locked", () => {
		unlockScroll();

		expect(isScrollLocked()).toBe(false);
		expect(scrollToSpy).not.toHaveBeenCalled();
	});
});
