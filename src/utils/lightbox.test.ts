import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { isScrollLocked, unlockScroll } from "./scrollLock";

const photosByTrigger = [
	{ group: "", src: "/a.jpg", alt: "A" },
	{ group: "", src: "/b.jpg", alt: "B" },
	{ group: "night-sky", src: "/sky.jpg", alt: "Sky" },
];

function buildLightboxElement(): {
	lightbox: HTMLDivElement;
	img: HTMLImageElement;
	closeButton: HTMLButtonElement;
} {
	const lightbox = document.createElement("div");
	lightbox.classList.add("hidden");
	lightbox.setAttribute("data-open", "false");
	const img = document.createElement("img");
	img.setAttribute("data-lightbox-img", "");
	const closeButton = document.createElement("button");
	closeButton.setAttribute("data-lightbox-close", "");
	lightbox.append(img, closeButton);
	document.body.appendChild(lightbox);
	return { lightbox, img, closeButton };
}

function buildTriggers(): HTMLButtonElement[] {
	return photosByTrigger.map(({ group, src, alt }) => {
		const trigger = document.createElement("button");
		trigger.setAttribute("data-lightbox-trigger", "");
		trigger.setAttribute("data-lightbox-src", src);
		trigger.setAttribute("data-lightbox-alt", alt);
		if (group) trigger.setAttribute("data-lightbox-group", group);
		document.body.appendChild(trigger);
		return trigger;
	});
}

describe("createLightboxHandlers", () => {
	let cleanup: () => void;

	beforeEach(() => {
		cleanup = () => {};
	});

	afterEach(() => {
		cleanup();
		while (isScrollLocked()) unlockScroll();
		for (const el of document.querySelectorAll("[data-lightbox-trigger]")) {
			el.remove();
		}
		document.querySelector("[data-lightbox]")?.remove();
	});

	it("opens with the trigger's photo and locks body scroll", async () => {
		const { lightbox, img, closeButton } = buildLightboxElement();
		const triggers = buildTriggers();
		const { createLightboxHandlers } = await import("./lightbox");
		const handlers = createLightboxHandlers(lightbox, triggers);
		handlers.init();
		cleanup = handlers.destroy;

		triggers[0].click();

		expect(handlers.isOpen()).toBe(true);
		expect(img.getAttribute("src")).toBe("/a.jpg");
		expect(img.getAttribute("alt")).toBe("A");
		expect(lightbox.classList.contains("flex")).toBe(true);
		expect(isScrollLocked()).toBe(true);
		expect(document.activeElement).toBe(closeButton);
	});

	it("clears the image on close so reopening another group cannot flash the old photo", async () => {
		const { lightbox, img } = buildLightboxElement();
		const triggers = buildTriggers();
		const { createLightboxHandlers } = await import("./lightbox");
		const handlers = createLightboxHandlers(lightbox, triggers);
		handlers.init();
		cleanup = handlers.destroy;

		triggers[0].click();
		expect(img.getAttribute("src")).toBe("/a.jpg");
		handlers.close();
		expect(img.getAttribute("src")).toBeNull();

		triggers[2].click();
		expect(img.getAttribute("src")).toBe("/sky.jpg");
	});

	it("steps through the group's photos with wrap-around", async () => {
		const { lightbox, img } = buildLightboxElement();
		const triggers = buildTriggers();
		const { createLightboxHandlers } = await import("./lightbox");
		const handlers = createLightboxHandlers(lightbox, triggers);
		handlers.init();
		cleanup = handlers.destroy;

		triggers[1].click();
		handlers.step(1);
		expect(img.getAttribute("src")).toBe("/a.jpg");
		handlers.step(-1);
		expect(img.getAttribute("src")).toBe("/b.jpg");
		handlers.step(-1);
		expect(img.getAttribute("src")).toBe("/a.jpg");
	});
});
