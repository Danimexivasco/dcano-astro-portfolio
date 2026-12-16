import { describe, expect, it } from "vitest";
import { getButtonClasses } from "./utils";

describe("button utils", () => {
	describe("getButtonClasses", () => {
		it("returns base classes by default", () => {
			const classes = getButtonClasses();
			expect(classes).toContain("inline-flex");
			expect(classes).toContain("items-center");
			expect(classes).toContain("justify-center");
			expect(classes).toContain("rounded-lg");
			expect(classes).toContain("transition-all");
		});

		it("returns focus-visible styles", () => {
			const classes = getButtonClasses();
			expect(classes).toContain("focus-visible:outline-2");
			expect(classes).toContain("focus-visible:outline-offset-2");
			expect(classes).toContain("focus-visible:outline-primary");
		});

		it("returns disabled styles", () => {
			const classes = getButtonClasses();
			expect(classes).toContain("disabled:opacity-50");
			expect(classes).toContain("disabled:pointer-events-none");
		});

		describe("variants", () => {
			it("applies primary variant classes", () => {
				const classes = getButtonClasses("primary");
				expect(classes).toContain("bg-primary");
				expect(classes).toContain("text-bg");
				expect(classes).toContain("hover:bg-primary-hover");
			});

			it("applies secondary variant classes", () => {
				const classes = getButtonClasses("secondary");
				expect(classes).toContain("bg-bg-subtle");
				expect(classes).toContain("text-primary");
				expect(classes).toContain("hover:text-primary-hover");
			});

			it("applies inverted variant classes", () => {
				const classes = getButtonClasses("inverted");
				expect(classes).toContain("bg-text");
				expect(classes).toContain("text-bg");
				expect(classes).toContain("hover:opacity-90");
			});

			it("applies outlined variant classes", () => {
				const classes = getButtonClasses("outlined");
				expect(classes).toContain("bg-transparent");
				expect(classes).toContain("text-primary");
				expect(classes).toContain("border border-primary");
				expect(classes).toContain("hover:bg-primary");
				expect(classes).toContain("hover:text-bg");
			});

			it("applies outlined-neutral variant classes", () => {
				const classes = getButtonClasses("outlined-neutral");
				expect(classes).toContain("bg-transparent");
				expect(classes).toContain("text-text-muted");
				expect(classes).toContain("border border-border");
				expect(classes).toContain("hover:border-text");
			});
			it("applies ghost variant classes", () => {
				const classes = getButtonClasses("ghost");
				expect(classes).toContain("bg-transparent");
				expect(classes).toContain("hover:bg-bg-subtle");
			});

			it("applies bare variant classes without hover background", () => {
				const classes = getButtonClasses("bare");
				expect(classes).toContain("bg-transparent");
				expect(classes).not.toContain("hover:bg");
			});
		});

		describe("sizes", () => {
			it("applies xs size classes", () => {
				const classes = getButtonClasses("primary", "xs");
				expect(classes).toContain("px-1");
				expect(classes).toContain("py-0.5");
				expect(classes).toContain("text-xs");
			});

			it("applies sm size classes", () => {
				const classes = getButtonClasses("primary", "sm");
				expect(classes).toContain("px-3");
				expect(classes).toContain("py-1.5");
				expect(classes).toContain("text-small");
			});

			it("applies md size classes", () => {
				const classes = getButtonClasses("primary", "md");
				expect(classes).toContain("px-4");
				expect(classes).toContain("py-2");
				expect(classes).toContain("text-base");
			});

			it("applies lg size classes", () => {
				const classes = getButtonClasses("primary", "lg");
				expect(classes).toContain("px-6");
				expect(classes).toContain("py-3");
				expect(classes).toContain("text-lg");
			});
		});

		it("appends custom class", () => {
			const classes = getButtonClasses("primary", "md", "w-full");
			expect(classes).toContain("w-full");
		});

		it("combines variant and size classes", () => {
			const classes = getButtonClasses("secondary", "lg");
			expect(classes).toContain("bg-bg-subtle");
			expect(classes).toContain("px-6");
			expect(classes).toContain("py-3");
		});
	});
});
