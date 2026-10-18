import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	createResumeMenuHandlers,
	GITHUB_URL,
	INTRO_EMAIL,
	linkedInUrl,
	mailtoUrl,
	RESUMES,
} from "./utils";

describe("intro urls", () => {
	it("returns the locale-specific LinkedIn URL", () => {
		expect(linkedInUrl("en")).toBe(
			"https://www.linkedin.com/in/daniel-cano-bernal/?locale=en-US",
		);
		expect(linkedInUrl("es")).toBe(
			"https://www.linkedin.com/in/daniel-cano-bernal/",
		);
	});

	it("builds a mailto URL from the address", () => {
		expect(mailtoUrl("daniel@example.com")).toBe("mailto:daniel@example.com");
		expect(mailtoUrl(INTRO_EMAIL)).toBe("mailto:");
	});

	it("points resume options at the public PDFs", () => {
		expect(GITHUB_URL).toBe("https://github.com/Danimexivasco/");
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
