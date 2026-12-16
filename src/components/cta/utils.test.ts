import { describe, expect, it } from "vitest";
import { CALENDLY_URL, getCtaCardClasses } from "./utils";

describe("cta utils", () => {
	describe("CALENDLY_URL", () => {
		it("points to the Calendly scheduling page", () => {
			expect(CALENDLY_URL).toBe("https://calendly.com/dcanodev");
		});
	});

	describe("getCtaCardClasses", () => {
		it("returns base card classes by default", () => {
			const classes = getCtaCardClasses();
			expect(classes).toContain("flex");
			expect(classes).toContain("flex-col");
			expect(classes).toContain("items-center");
			expect(classes).toContain("rounded-2xl");
			expect(classes).toContain("squircle");
			expect(classes).toContain("shadow-card");
			expect(classes).toContain("text-center");
		});

		it("returns theme-aware surface styles", () => {
			const classes = getCtaCardClasses();
			expect(classes).toContain("bg-bg-subtle/70");
			expect(classes).toContain("dark:border-border/50");
		});

		it("returns responsive padding", () => {
			const classes = getCtaCardClasses();
			expect(classes).toContain("p-8");
			expect(classes).toContain("md:p-16");
		});

		it("appends custom class", () => {
			const classes = getCtaCardClasses("max-w-2xl");
			expect(classes).toContain("max-w-2xl");
		});
	});
});
