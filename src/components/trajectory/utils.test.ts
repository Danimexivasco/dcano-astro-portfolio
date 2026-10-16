import { describe, expect, it } from "vitest";
import { formatPeriod, localize, TRAJECTORY_ITEMS } from "./utils";

describe("trajectory data", () => {
	it("has unique ids", () => {
		const ids = TRAJECTORY_ITEMS.map((item) => item.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it("is ordered chronologically (oldest first)", () => {
		const starts = TRAJECTORY_ITEMS.map((item) => Number(item.startYear));
		expect([...starts].sort((a, b) => a - b)).toEqual(starts);
	});

	it("has exactly one current role, placed last", () => {
		const current = TRAJECTORY_ITEMS.filter((item) => item.endYear === null);
		expect(current).toHaveLength(1);
		expect(TRAJECTORY_ITEMS.at(-1)?.endYear).toBeNull();
	});

	it("uses four-digit years", () => {
		for (const item of TRAJECTORY_ITEMS) {
			expect(item.startYear).toMatch(/^\d{4}$/);
			if (item.endYear !== null) expect(item.endYear).toMatch(/^\d{4}$/);
		}
	});

	it("provides non-empty en and es copy for every localized field", () => {
		for (const item of TRAJECTORY_ITEMS) {
			for (const text of [item.role, item.summary]) {
				expect(text.en.trim()).not.toBe("");
				expect(text.es.trim()).not.toBe("");
			}
			expect(item.tasks.length).toBeGreaterThan(0);
			for (const task of item.tasks) {
				expect(task.en.trim()).not.toBe("");
				expect(task.es.trim()).not.toBe("");
			}
		}
	});
});

describe("formatPeriod", () => {
	it("joins start and end years with an em dash", () => {
		expect(
			formatPeriod({ startYear: "2019", endYear: "2020" }, "Present"),
		).toBe("2019 — 2020");
	});

	it("uses the present label when there is no end year", () => {
		expect(formatPeriod({ startYear: "2026", endYear: null }, "Present")).toBe(
			"2026 — Present",
		);
	});
});

describe("localize", () => {
	it("returns the requested language", () => {
		expect(localize({ en: "Hello", es: "Hola" }, "es")).toBe("Hola");
	});

	it("falls back to English when the translation is empty", () => {
		expect(localize({ en: "Hello", es: "" }, "es")).toBe("Hello");
	});
});
