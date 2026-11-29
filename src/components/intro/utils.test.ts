import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createResumeMenuHandlers, RESUMES } from "./utils";

describe("resume urls", () => {
	it("points resume options at the public PDFs", () => {
		expect(RESUMES.es).toEqual({
			href: "/resumes/daniel-cano-es-cv.pdf",
			filename: "daniel-cano-es-cv.pdf",
		});
		expect(RESUMES.en).toEqual({
			href: "/resumes/daniel-cano-en-cv.pdf",
			filename: "daniel-cano-en-cv.pdf",
		});
	});
});

describe("createResumeMenuHandlers", () => {
	let mockMenu: HTMLDivElement;
	let mockButton: HTMLButtonElement;
	let mockList: HTMLUListElement;
	let mockLink: HTMLAnchorElement;

	beforeEach(() => {
		mockLink = document.createElement("a");
		mockButton = document.createElement("button");
		mockButton.setAttribute("aria-expanded", "false");
		mockList = document.createElement("ul");
		mockList.classList.add("hidden");
		mockList.appendChild(mockLink);

		mockMenu = document.createElement("div");
		mockMenu.id = "resume-menu";
		mockMenu.appendChild(mockButton);
		mockMenu.appendChild(mockList);
		document.body.appendChild(mockMenu);
	});

	afterEach(() => {
		document.body.removeChild(mockMenu);
	});

	describe("toggleMenu", () => {
		it("toggles aria-expanded and the hidden class", () => {
			const { toggleMenu } = createResumeMenuHandlers("resume-menu");

			toggleMenu();
			expect(mockButton.getAttribute("aria-expanded")).toBe("true");
			expect(mockList.classList.contains("hidden")).toBe(false);

			toggleMenu();
			expect(mockButton.getAttribute("aria-expanded")).toBe("false");
			expect(mockList.classList.contains("hidden")).toBe(true);
		});
	});

	describe("positionMenu", () => {
		afterEach(() => {
			vi.unstubAllGlobals();
		});

		it("opens upward when the menu would overflow the bottom edge", () => {
			vi.stubGlobal("innerHeight", 768);
			vi.spyOn(mockList, "getBoundingClientRect").mockReturnValue(
				new DOMRect(0, 700, 160, 110),
			);
			const { openMenu } = createResumeMenuHandlers("resume-menu");

			openMenu();

			expect(mockList.style.top).toBe("auto");
			expect(mockList.style.bottom).toBe("100%");
			expect(mockList.style.marginTop).toMatch(/^0(px)?$/);
			expect(mockList.style.marginBottom).toMatch(/^4(px)?$/);
		});

		it("keeps the default downward placement when there is room below", () => {
			vi.stubGlobal("innerHeight", 768);
			vi.spyOn(mockList, "getBoundingClientRect").mockReturnValue(
				new DOMRect(0, 500, 160, 110),
			);
			const { openMenu } = createResumeMenuHandlers("resume-menu");

			openMenu();

			expect(mockList.style.top).toBe("");
			expect(mockList.style.bottom).toBe("");
		});

		it("aligns to the right edge when the menu would overflow it", () => {
			vi.stubGlobal("innerWidth", 390);
			vi.spyOn(mockList, "getBoundingClientRect").mockReturnValue(
				new DOMRect(300, 100, 160, 110),
			);
			const { openMenu } = createResumeMenuHandlers("resume-menu");

			openMenu();

			expect(mockList.style.left).toBe("auto");
			expect(mockList.style.right).toMatch(/^0(px)?$/);
		});

		it("recomputes the position on every open", () => {
			vi.stubGlobal("innerHeight", 768);
			const rectSpy = vi
				.spyOn(mockList, "getBoundingClientRect")
				.mockReturnValue(new DOMRect(0, 700, 160, 110));
			const { toggleMenu } = createResumeMenuHandlers("resume-menu");

			toggleMenu();
			expect(mockList.style.bottom).toMatch(/^100%(px)?$/);

			rectSpy.mockReturnValue(new DOMRect(0, 300, 160, 110));
			toggleMenu();
			toggleMenu();
			expect(mockList.style.bottom).toBe("");
		});
	});

	describe("handleOutsideClick", () => {
		it("closes the menu when the click target is outside", () => {
			mockButton.setAttribute("aria-expanded", "true");
			mockList.classList.remove("hidden");
			const { handleOutsideClick } = createResumeMenuHandlers("resume-menu");
			const outside = document.createElement("div");
			document.body.appendChild(outside);

			outside.addEventListener("click", (event) => {
				handleOutsideClick(event);
			});
			outside.click();

			expect(mockButton.getAttribute("aria-expanded")).toBe("false");
			expect(mockList.classList.contains("hidden")).toBe(true);
			document.body.removeChild(outside);
		});

		it("keeps the menu open when the click target is inside", () => {
			mockButton.setAttribute("aria-expanded", "true");
			mockList.classList.remove("hidden");
			const { handleOutsideClick } = createResumeMenuHandlers("resume-menu");

			mockButton.addEventListener("click", (event) => {
				handleOutsideClick(event);
			});
			mockButton.click();

			expect(mockButton.getAttribute("aria-expanded")).toBe("true");
			expect(mockList.classList.contains("hidden")).toBe(false);
		});
	});

	describe("handleKeydown", () => {
		it("closes on Escape and returns focus to the trigger", () => {
			mockButton.setAttribute("aria-expanded", "true");
			mockList.classList.remove("hidden");
			const { handleKeydown } = createResumeMenuHandlers("resume-menu");

			handleKeydown(new KeyboardEvent("keydown", { key: "Escape" }));

			expect(mockButton.getAttribute("aria-expanded")).toBe("false");
			expect(mockList.classList.contains("hidden")).toBe(true);
			expect(document.activeElement).toBe(mockButton);
		});

		it("does not steal focus when the menu is closed", () => {
			const other = document.createElement("button");
			document.body.appendChild(other);
			other.focus();
			const { handleKeydown } = createResumeMenuHandlers("resume-menu");

			handleKeydown(new KeyboardEvent("keydown", { key: "Escape" }));

			expect(document.activeElement).toBe(other);
			expect(mockButton.getAttribute("aria-expanded")).toBe("false");
			document.body.removeChild(other);
		});
	});

	describe("handleLinkClick", () => {
		it("closes the menu when an option is activated", () => {
			mockButton.setAttribute("aria-expanded", "true");
			mockList.classList.remove("hidden");
			const { handleLinkClick } = createResumeMenuHandlers("resume-menu");

			handleLinkClick();

			expect(mockButton.getAttribute("aria-expanded")).toBe("false");
			expect(mockList.classList.contains("hidden")).toBe(true);
		});
	});

	describe("init", () => {
		it("toggles from the trigger without stopping propagation", () => {
			const { init, destroy } = createResumeMenuHandlers("resume-menu");
			init();

			const event = new MouseEvent("click", { bubbles: true });
			const stopPropagationSpy = vi.spyOn(event, "stopPropagation");
			mockButton.dispatchEvent(event);

			expect(stopPropagationSpy).not.toHaveBeenCalled();
			expect(mockButton.getAttribute("aria-expanded")).toBe("true");
			expect(mockList.classList.contains("hidden")).toBe(false);
			destroy();
		});

		it("closes another menu instance when this trigger is clicked", () => {
			const otherButton = document.createElement("button");
			otherButton.setAttribute("aria-expanded", "false");
			const otherList = document.createElement("ul");
			otherList.classList.add("hidden");
			const otherMenu = document.createElement("div");
			otherMenu.id = "other-menu";
			otherMenu.appendChild(otherButton);
			otherMenu.appendChild(otherList);
			document.body.appendChild(otherMenu);

			const first = createResumeMenuHandlers("resume-menu");
			const second = createResumeMenuHandlers("other-menu");
			first.init();
			second.init();
			second.openMenu();

			expect(otherButton.getAttribute("aria-expanded")).toBe("true");

			mockButton.dispatchEvent(new MouseEvent("click", { bubbles: true }));

			expect(mockButton.getAttribute("aria-expanded")).toBe("true");
			expect(otherButton.getAttribute("aria-expanded")).toBe("false");
			expect(otherList.classList.contains("hidden")).toBe(true);

			first.destroy();
			second.destroy();
			document.body.removeChild(otherMenu);
		});

		it("closes on Escape after init", () => {
			const { init, destroy } = createResumeMenuHandlers("resume-menu");
			init();
			mockButton.click();

			document.dispatchEvent(
				new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
			);

			expect(mockButton.getAttribute("aria-expanded")).toBe("false");
			expect(document.activeElement).toBe(mockButton);
			destroy();
		});
	});
});
