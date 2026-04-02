import { beforeEach, describe, expect, it, vi } from "vitest";
import { applyTheme, THEME_KEY, THEME_OPTIONS, toggleTheme } from "./utils";

describe("theme utils", () => {
	beforeEach(() => {
		document.documentElement.className = "";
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

	it("toggleTheme switches from light to dark", () => {
		document.documentElement.classList.remove("dark");

		const setItemSpy = vi.spyOn(localStorage, "setItem");

		toggleTheme();

		expect(setItemSpy).toHaveBeenCalledWith(THEME_KEY, "dark");
		expect(document.documentElement.classList.contains("dark")).toBe(true);
	});

	it("toggleTheme switches from dark to light", () => {
		document.documentElement.classList.add("dark");

		const setItemSpy = vi.spyOn(localStorage, "setItem");

		toggleTheme();

		expect(setItemSpy).toHaveBeenCalledWith(THEME_KEY, "light");
		expect(document.documentElement.classList.contains("dark")).toBe(false);
	});
});
