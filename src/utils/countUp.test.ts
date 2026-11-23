import { afterEach, describe, expect, it, vi } from "vitest";
import { initCountUp } from "./countUp";

describe("initCountUp", () => {
	afterEach(() => {
		document.body.replaceChildren();
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	const stubObserver = () => {
		let callback: IntersectionObserverCallback = () => {};
		vi.stubGlobal(
			"IntersectionObserver",
			class {
				constructor(cb: IntersectionObserverCallback) {
					callback = cb;
				}
				observe = vi.fn();
				unobserve = vi.fn();
				disconnect = vi.fn();
			},
		);
		return () => callback;
	};

	const fireVisible = (
		callback: IntersectionObserverCallback,
		target: HTMLElement,
	) => {
		callback(
			[{ isIntersecting: true, target } as IntersectionObserverEntry],
			{} as IntersectionObserver,
		);
	};

	it("counts numeric values up to their target when visible", () => {
		const getCallback = stubObserver();
		let clock = 0;
		vi.spyOn(performance, "now").mockImplementation(() => clock);
		vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
			clock += 600;
			cb(clock);
			return 0;
		});

		const stat = document.createElement("dd");
		stat.dataset.countUp = "";
		stat.textContent = "1640+";
		document.body.appendChild(stat);

		initCountUp();
		fireVisible(getCallback(), stat);

		expect(stat.textContent).toBe("1640+");
	});

	it("leaves non-numeric values untouched", () => {
		const getCallback = stubObserver();

		const stat = document.createElement("dd");
		stat.dataset.countUp = "";
		stat.textContent = "♾️";
		document.body.appendChild(stat);

		initCountUp();
		fireVisible(getCallback(), stat);

		expect(stat.textContent).toBe("♾️");
	});

	it("skips the animation entirely when reduced motion is preferred", () => {
		vi.spyOn(window, "matchMedia").mockReturnValue({
			matches: true,
		} as MediaQueryList);
		const observe = vi.fn();
		vi.stubGlobal(
			"IntersectionObserver",
			class {
				observe = observe;
				unobserve = vi.fn();
				disconnect = vi.fn();
			},
		);

		const stat = document.createElement("dd");
		stat.dataset.countUp = "";
		stat.textContent = "10+";
		document.body.appendChild(stat);

		initCountUp();

		expect(observe).not.toHaveBeenCalled();
		expect(stat.textContent).toBe("10+");
	});
});
