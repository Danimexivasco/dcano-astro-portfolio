import { beforeEach, describe, expect, it, vi } from "vitest";
import {
	applyTheme,
	handleToggle,
	THEME_KEY,
	THEME_OPTIONS,
	toggleTheme,
} from "./utils";

describe("theme utils", () => {
	beforeEach(() => {
		document.documentElement.className = "";
		document.documentElement.style.cssText = "";
		localStorage.clear();
		vi.restoreAllMocks();
	});

	it("exports theme constants", () => {
		expect(THEME_KEY).toBe("theme");
		expect(THEME_OPTIONS).toEqual({ light: "light", dark: "dark" });
	});

	it("applyTheme adds dark class when theme is dark", () => {
		applyTheme(THEME_OPTIONS.dark);
		expect(document.documentElement.classList.contains("dark")).toBe(true);
	});

	it("applyTheme removes dark class when theme is light", () => {
		document.documentElement.classList.add("dark");

		applyTheme(THEME_OPTIONS.light);

		expect(document.documentElement.classList.contains("dark")).toBe(false);
	});

	describe("toggleTheme", () => {
		beforeEach(() => {
			vi.stubGlobal("startViewTransition", undefined);
		});

		it("switches from light to dark without view transition", () => {
			document.documentElement.classList.remove("dark");

			const setItemSpy = vi.spyOn(localStorage, "setItem");

			toggleTheme();

			expect(setItemSpy).toHaveBeenCalledWith(THEME_KEY, "dark");
			expect(document.documentElement.classList.contains("dark")).toBe(true);
		});

		it("switches from dark to light without view transition", () => {
			document.documentElement.classList.add("dark");

			const setItemSpy = vi.spyOn(localStorage, "setItem");

			toggleTheme();

			expect(setItemSpy).toHaveBeenCalledWith(THEME_KEY, "light");
			expect(document.documentElement.classList.contains("dark")).toBe(false);
		});

		it("uses view transition when available", () => {
			document.documentElement.classList.remove("dark");
			const mockTransition = { finished: Promise.resolve() };
			const startViewTransitionSpy = vi.fn(() => mockTransition);
			Object.defineProperty(document, "startViewTransition", {
				value: startViewTransitionSpy,
				configurable: true,
			});

			const setItemSpy = vi.spyOn(localStorage, "setItem");

			toggleTheme();

			expect(startViewTransitionSpy).toHaveBeenCalled();
			expect(setItemSpy).toHaveBeenCalledWith(THEME_KEY, "dark");
		});
	});

	describe("handleToggle", () => {
		const mockEvent = {
			target: {
				getBoundingClientRect: vi.fn(() => ({
					left: 100,
					top: 50,
					width: 40,
					height: 40,
				})),
			},
		} as unknown as MouseEvent;

		beforeEach(() => {
			vi.stubGlobal("innerWidth", 1000);
			vi.stubGlobal("innerHeight", 800);
			vi.stubGlobal("startViewTransition", undefined);
		});

		it("sets circle-x CSS variable", () => {
			handleToggle(mockEvent);

			const circleX =
				document.documentElement.style.getPropertyValue("--circle-x");
			expect(circleX).toMatch(/\d+(\.\d+)?%/);
		});

		it("sets circle-y CSS variable", () => {
			handleToggle(mockEvent);

			const circleY =
				document.documentElement.style.getPropertyValue("--circle-y");
			expect(circleY).toMatch(/\d+(\.\d+)?%/);
		});

		it("calls toggleTheme", () => {
			const setItemSpy = vi.spyOn(localStorage, "setItem");

			handleToggle(mockEvent);

			expect(setItemSpy).toHaveBeenCalled();
		});
	});
});
