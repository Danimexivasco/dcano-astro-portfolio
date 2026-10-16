import { describe, expect, it } from "vitest";
import { getContainerClasses } from "./utils";

describe("container utils", () => {
	describe("getContainerClasses", () => {
		it("returns base classes by default", () => {
			const classes = getContainerClasses();
			expect(classes).toContain("w-full");
			expect(classes).toContain("max-w-7xl");
			expect(classes).toContain("mx-auto");
			expect(classes).toContain("px-horizontal");
		});

		it("appends custom classes", () => {
			const classes = getContainerClasses("flex flex-col gap-4");
			expect(classes).toContain("max-w-7xl");
			expect(classes).toContain("flex");
			expect(classes).toContain("flex-col");
			expect(classes).toContain("gap-4");
		});
	});
});
