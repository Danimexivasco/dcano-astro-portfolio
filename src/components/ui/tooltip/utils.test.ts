import { afterEach, describe, expect, it, vi } from "vitest";
import {
	closeOpenTooltips,
	getTooltipClasses,
	toggleTooltipOnTap,
} from "./utils";

describe("getTooltipClasses", () => {
	it("reveals on hover and keyboard focus of the group trigger", () => {
		const classes = getTooltipClasses();
		expect(classes).toContain("group-hover:opacity-100");
		expect(classes).toContain("group-focus-visible:opacity-100");
	});

	it("stays display:none below md unless its trigger is data-open", () => {
		const classes = getTooltipClasses();
		expect(classes).toContain("hidden");
		expect(classes).toContain("group-data-[open]:block");
		expect(classes).toContain("md:block");
	});

	it("reveals while the trigger is toggled open (touch tap)", () => {
		const classes = getTooltipClasses();
		expect(classes).toContain("group-data-[open]:opacity-100");
		expect(classes).toContain("group-data-[open]:translate-y-0");
	});

	it("wraps and clamps its width when open below md so it never overflows the viewport", () => {
		const classes = getTooltipClasses();
		expect(classes).toContain("group-data-[open]:whitespace-normal");
		expect(classes).toContain("max-md:max-w-48");
	});

	it("appends custom classes", () => {
		expect(getTooltipClasses("hidden md:block")).toContain("hidden md:block");
	});
});

describe("toggleTooltipOnTap", () => {
	afterEach(() => {
		document.body.innerHTML = "";
		vi.restoreAllMocks();
	});

	// Dispatch bubbles the event (sets `target`) and runs the handler, which is
	// registered on `document` by TechIcon.astro, not here.
	const tap = (element: Element) => {
		const event = new MouseEvent("click", { bubbles: true });
		element.dispatchEvent(event);
		toggleTooltipOnTap(event);
	};

	it("opens the tapped tooltip and closes the previous one", () => {
		document.body.innerHTML = `
			<span data-tooltip-trigger data-open><span data-tooltip>A</span></span>
			<span data-tooltip-trigger><span data-tooltip>B</span></span>`;
		const [open, tapped] = document.querySelectorAll("[data-tooltip-trigger]");
		tap(tapped);
		expect(tapped.hasAttribute("data-open")).toBe(true);
		expect(open.hasAttribute("data-open")).toBe(false);
	});

	it("closes again on a second tap and clears the clamp margin", () => {
		document.body.innerHTML = `<span data-tooltip-trigger><span data-tooltip>A</span></span>`;
		const trigger = document.querySelector(
			"[data-tooltip-trigger]",
		) as HTMLElement;
		const tooltip = document.querySelector("[data-tooltip]") as HTMLElement;
		tooltip.style.marginLeft = "10px";
		tap(trigger);
		tap(trigger);
		expect(trigger.hasAttribute("data-open")).toBe(false);
		expect(tooltip.getAttribute("style")).toBeNull();
	});

	it("closes all tooltips when clicking outside any trigger", () => {
		document.body.innerHTML = `
			<span data-tooltip-trigger data-open><span data-tooltip>A</span></span>
			<p>outside</p>`;
		tap(document.querySelector("p") as HTMLElement);
		expect(document.querySelector("[data-open]")).toBeNull();
	});

	it("closes open tooltips on scroll", () => {
		document.body.innerHTML = `<span data-tooltip-trigger data-open><span data-tooltip style="margin-left:10px">A</span></span>`;
		closeOpenTooltips();
		expect(document.querySelector("[data-open]")).toBeNull();
		expect(
			document.querySelector("[data-tooltip]")?.getAttribute("style"),
		).toBeNull();
	});

	it("clamps an open tooltip inside the viewport on mobile, not on desktop", () => {
		document.body.innerHTML = `<span data-tooltip-trigger><span data-tooltip>A</span></span>`;
		const trigger = document.querySelector(
			"[data-tooltip-trigger]",
		) as HTMLElement;
		const tooltip = document.querySelector("[data-tooltip]") as HTMLElement;

		// happy-dom's matchMedia ignores a redefined innerWidth, so stub it.
		vi.spyOn(window, "matchMedia").mockReturnValue({
			matches: false,
		} as MediaQueryList);
		tap(trigger);
		// happy-dom reports no layout, so the tooltip sits at left 0 and gets
		// shifted by the full 16px viewport margin.
		expect(tooltip.style.marginLeft).toBe("16px");

		vi.spyOn(window, "matchMedia").mockReturnValue({
			matches: true,
		} as MediaQueryList);
		trigger.removeAttribute("data-open");
		tooltip.removeAttribute("style");
		tap(trigger);
		expect(tooltip.style.marginLeft).toBe("");
	});
});
