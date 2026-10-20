import { describe, expect, it } from "vitest";
import { getTooltipClasses } from "./utils";

describe("getTooltipClasses", () => {
	it("reveals on hover and keyboard focus of the group trigger", () => {
		const classes = getTooltipClasses();
		expect(classes).toContain("group-hover:opacity-100");
		expect(classes).toContain("group-focus-visible:opacity-100");
	});

	it("stays display:none below md so it never overflows the viewport", () => {
		expect(getTooltipClasses()).toContain("hidden md:block");
	});

	it("appends custom classes", () => {
		expect(getTooltipClasses("hidden md:block")).toContain("hidden md:block");
	});
});
