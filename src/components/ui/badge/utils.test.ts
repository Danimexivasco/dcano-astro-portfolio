import { describe, expect, it } from "vitest";
import { getBadgeClasses } from "./utils";

describe("badge utils", () => {
	describe("getBadgeClasses", () => {
		it("returns base classes by default", () => {
			const classes = getBadgeClasses();
			expect(classes).toContain("inline-flex");
			expect(classes).toContain("items-center");
			expect(classes).toContain("font-mono");
			expect(classes).toContain("uppercase");
			expect(classes).toContain("tracking-widest");
			expect(classes).toContain("rounded-xl");
			expect(classes).toContain("bg-bg-subtle");
			expect(classes).toContain("squircle");
		});

		describe("variants", () => {
			it("applies primary variant classes", () => {
				const classes = getBadgeClasses("primary");
				expect(classes).toContain("text-primary");
			});

			it("applies muted variant classes", () => {
				const classes = getBadgeClasses("muted");
				expect(classes).toContain("text-muted");
			});

			it("applies accent variant classes", () => {
				const classes = getBadgeClasses("accent");
				expect(classes).toContain("text-accent");
				expect(classes).toContain("dark:text-accent-green");
			});
		});

		describe("sizes", () => {
			it("defaults to md size", () => {
				const classes = getBadgeClasses();
				expect(classes).toContain("px-4");
				expect(classes).toContain("py-2");
				expect(classes).toContain("text-small");
			});

			it("applies sm size classes", () => {
				const classes = getBadgeClasses("primary", "sm");
				expect(classes).toContain("px-2.5");
				expect(classes).toContain("py-1");
				expect(classes).toContain("text-xs");
			});

			it("applies md size classes", () => {
				const classes = getBadgeClasses("primary", "md");
				expect(classes).toContain("px-4");
				expect(classes).toContain("py-2");
				expect(classes).toContain("text-small");
			});
		});

		describe("casing", () => {
			it("applies uppercase casing by default", () => {
				const classes = getBadgeClasses();
				expect(classes).toContain("uppercase");
				expect(classes).toContain("tracking-widest");
			});

			it("applies normal casing without uppercase or wide tracking", () => {
				const classes = getBadgeClasses("primary", "md", "", "normal");
				expect(classes).not.toContain("uppercase");
				expect(classes).not.toContain("tracking-widest");
			});
		});

		it("appends custom class", () => {
			const classes = getBadgeClasses("primary", "sm", "w-full");
			expect(classes).toContain("w-full");
		});

		it("combines variant and size classes", () => {
			const classes = getBadgeClasses("muted", "md");
			expect(classes).toContain("text-muted");
			expect(classes).toContain("px-4");
			expect(classes).toContain("py-2");
		});
	});
});
