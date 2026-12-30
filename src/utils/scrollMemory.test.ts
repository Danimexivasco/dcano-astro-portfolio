import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initScrollMemory } from "./scrollMemory";

const saveLink = () =>
	document.querySelector<HTMLElement>("[data-scroll-save]") as HTMLElement;
const returnLink = () =>
	document.querySelector<HTMLElement>("[data-scroll-return]") as HTMLElement;
const click = (el: HTMLElement, init: MouseEventInit = {}) =>
	el.dispatchEvent(new MouseEvent("click", { bubbles: true, ...init }));

describe("scroll memory", () => {
	beforeEach(() => {
		document.body.innerHTML = `
			<a href="#detail" data-scroll-save=""></a>
			<a href="#list" data-scroll-return=""></a>
		`;
		vi.spyOn(window, "scrollTo").mockImplementation(() => {});
	});

	/** Simulates the detail page: only the back link, no list to save. */
	function loadDetailPage() {
		document.body.innerHTML = `
			<a href="#list" data-scroll-return=""></a>
		`;
		initScrollMemory();
	}

	/** Simulates the list page loading again after the back link. */
	function loadListPage() {
		document.body.innerHTML = `
			<a href="#detail" data-scroll-save=""></a>
			<a href="#list" data-scroll-return=""></a>
		`;
		initScrollMemory();
	}

	afterEach(() => {
		sessionStorage.clear();
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
		document.body.innerHTML = "";
	});

	it("restores the position saved on the list after the detail page and back", () => {
		vi.stubGlobal("scrollY", 800);
		initScrollMemory();
		click(saveLink());

		loadDetailPage(); // must keep the saved position
		click(returnLink());

		loadListPage();

		expect(window.scrollTo).toHaveBeenCalledWith(0, 800);
	});

	it("starts at the top when the list is reached without the back link", () => {
		vi.stubGlobal("scrollY", 800);
		initScrollMemory();
		click(saveLink());

		loadDetailPage(); // e.g. header navigation from the detail page

		loadListPage();

		expect(window.scrollTo).not.toHaveBeenCalled();
	});

	it("ignores modified clicks, which open a new tab", () => {
		vi.stubGlobal("scrollY", 800);
		initScrollMemory();
		click(saveLink());
		vi.stubGlobal("scrollY", 100);
		click(saveLink(), { ctrlKey: true });
		click(returnLink(), { metaKey: true });

		initScrollMemory();

		expect(window.scrollTo).not.toHaveBeenCalled();
	});

	it("ignores a saved position that is not a positive number", () => {
		vi.stubGlobal("scrollY", Number.NaN);
		initScrollMemory();
		click(saveLink());
		click(returnLink());

		initScrollMemory();

		expect(window.scrollTo).not.toHaveBeenCalled();
	});

	it("drops the saved position when the list comes from the back/forward cache", () => {
		vi.stubGlobal("scrollY", 800);
		initScrollMemory();
		click(saveLink());
		window.dispatchEvent(
			Object.assign(new Event("pageshow"), { persisted: true }),
		);
		click(returnLink());

		loadListPage();

		expect(window.scrollTo).not.toHaveBeenCalled();
	});
});
