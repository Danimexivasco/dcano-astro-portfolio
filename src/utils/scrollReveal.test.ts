import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initScrollReveal } from "./scrollReveal";

describe("initScrollReveal", () => {
	let section: HTMLElement;

	beforeEach(() => {
		section = document.createElement("section");
		section.setAttribute("data-reveal-on-scroll", "");
		document.body.appendChild(section);
	});

	afterEach(() => {
		document.body.replaceChildren();
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it("reveals a section once when it enters the viewport", () => {
		let callback: IntersectionObserverCallback = () => {};
		const observe = vi.fn();
		const unobserve = vi.fn();
		const disconnect = vi.fn();
		vi.stubGlobal(
			"IntersectionObserver",
			class {
				constructor(cb: IntersectionObserverCallback) {
					callback = cb;
				}
				observe = observe;
				unobserve = unobserve;
				disconnect = disconnect;
			},
		);

		const onReveal = vi.fn();
		section.addEventListener("scrollreveal", onReveal);
		const destroy = initScrollReveal();
		expect(section.dataset.reveal).toBe("pending");
		expect(observe).toHaveBeenCalledWith(section);

		callback(
			[{ isIntersecting: false, target: section } as IntersectionObserverEntry],
			{} as IntersectionObserver,
		);
		expect(section.dataset.reveal).toBe("pending");

		callback(
			[{ isIntersecting: true, target: section } as IntersectionObserverEntry],
			{} as IntersectionObserver,
		);
		expect(section.dataset.reveal).toBe("visible");
		expect(onReveal).toHaveBeenCalledOnce();
		expect(unobserve).toHaveBeenCalledWith(section);

		destroy();
		expect(disconnect).toHaveBeenCalledOnce();
	});

	it("supports a custom intersection threshold", () => {
		let options: IntersectionObserverInit | undefined;
		section.dataset.revealThreshold = "0.4";
		vi.stubGlobal(
			"IntersectionObserver",
			class {
				constructor(
					_callback: IntersectionObserverCallback,
					init: IntersectionObserverInit,
				) {
					options = init;
				}
				observe = vi.fn();
				unobserve = vi.fn();
				disconnect = vi.fn();
			},
		);

		initScrollReveal();

		expect(options?.threshold).toBe(0.4);
	});

	it("shows sections immediately when reduced motion is preferred", () => {
		vi.spyOn(window, "matchMedia").mockReturnValue({
			matches: true,
		} as MediaQueryList);

		initScrollReveal();

		expect(section.dataset.reveal).toBe("visible");
	});

	it("shows sections when IntersectionObserver is unavailable", () => {
		vi.stubGlobal("IntersectionObserver", undefined);

		initScrollReveal();

		expect(section.dataset.reveal).toBe("visible");
	});
});
