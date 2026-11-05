import {
	DEFAULT_ROW_SPEED,
	getMarqueeItemClasses,
	getMarqueeItemLabelClasses,
	getMarqueeSetClasses,
	resolveRowSpeed,
} from "./utils";

describe("resolveRowSpeed", () => {
	it("returns the default speed when speed is undefined", () => {
		expect(resolveRowSpeed()).toBe(DEFAULT_ROW_SPEED);
	});

	it("returns the default speed when speed is not positive", () => {
		expect(resolveRowSpeed(0)).toBe(DEFAULT_ROW_SPEED);
		expect(resolveRowSpeed(-10)).toBe(DEFAULT_ROW_SPEED);
	});

	it("returns the default speed when speed is not finite", () => {
		expect(resolveRowSpeed(Number.NaN)).toBe(DEFAULT_ROW_SPEED);
		expect(resolveRowSpeed(Number.POSITIVE_INFINITY)).toBe(DEFAULT_ROW_SPEED);
	});

	it("returns the given speed when it is a positive finite number", () => {
		expect(resolveRowSpeed(64)).toBe(64);
		expect(resolveRowSpeed(40.5)).toBe(40.5);
	});
});

describe("getMarqueeItemClasses", () => {
	it("returns the base card classes by default", () => {
		const classes = getMarqueeItemClasses();

		expect(classes).toContain("rounded-2xl");
		expect(classes).toContain("bg-bg-subtle");
		expect(classes).toContain("h-28");
		expect(classes).toContain("md:h-36");
		expect(classes).toContain("shrink-0");
		expect(classes).toContain("will-change-transform");
	});

	it("appends custom classes alongside the base classes", () => {
		const classes = getMarqueeItemClasses("w-full");

		expect(classes).toContain("w-full");
		expect(classes).toContain("rounded-2xl");
	});
});

describe("getMarqueeItemLabelClasses", () => {
	it("returns the base label classes by default", () => {
		const classes = getMarqueeItemLabelClasses();

		expect(classes).toContain("font-mono");
		expect(classes).toContain("uppercase");
		expect(classes).toContain("text-muted");
	});

	it("appends custom classes alongside the base classes", () => {
		const classes = getMarqueeItemLabelClasses("text-primary");

		expect(classes).toContain("text-primary");
		expect(classes).toContain("font-mono");
	});
});

describe("getMarqueeSetClasses", () => {
	it("returns the base set classes with trailing padding matching the gap", () => {
		const classes = getMarqueeSetClasses();

		expect(classes).toContain("flex");
		expect(classes).toContain("shrink-0");
		expect(classes).toContain("gap-4");
		expect(classes).toContain("pr-4");
		expect(classes).toContain("md:gap-[18px]");
		expect(classes).toContain("md:pr-[18px]");
	});

	it("appends custom classes alongside the base classes", () => {
		const classes = getMarqueeSetClasses("opacity-50");

		expect(classes).toContain("opacity-50");
		expect(classes).toContain("flex");
	});
});
