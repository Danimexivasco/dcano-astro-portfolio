import { describe, expect, it } from "vitest";
import { getCalloutClasses } from "./utils";

describe("callout utils", () => {
	describe("getCalloutClasses", () => {
		it("returns base classes by default", () => {
			const classes = getCalloutClasses();
			expect(classes).toContain("flex");
			expect(classes).toContain("gap-3");
			expect(classes).toContain("rounded-xl");
			expect(classes).toContain("border-l-4");
			expect(classes).toContain("bg-bg-subtle");
			expect(classes).toContain("px-4");
			expect(classes).toContain("py-3");
		});

		it("applies warning variant classes", () => {
			const classes = getCalloutClasses("warning");
			expect(classes).toContain("border-amber-500/70");
		});

		it("appends custom class", () => {
			const classes = getCalloutClasses("warning", "w-full");
			expect(classes).toContain("w-full");
		});
	});
});
