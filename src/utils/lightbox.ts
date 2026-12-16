import { trapFocusTab } from "./focusTrap";
import { lockScroll, unlockScroll } from "./scrollLock";

/**
 * Groups lightbox triggers by `data-lightbox-group` (empty string = default
 * group) and computes the starting index of each trigger's photos within its
 * group. A trigger without `data-lightbox-photos` contributes a single photo
 * from `data-lightbox-src` / `data-lightbox-alt`.
 */
export type LightboxPhoto = { src: string; alt: string };

type TriggerDataset = {
	lightboxGroup?: string;
	lightboxPhotos?: string;
	lightboxSrc?: string;
	lightboxAlt?: string;
};

export function buildLightboxGroups(triggers: { dataset: TriggerDataset }[]): {
	photosByGroup: Map<string, LightboxPhoto[]>;
	startIndexByTrigger: Map<object, number>;
} {
	const photosByGroup = new Map<string, LightboxPhoto[]>();
	const startIndexByTrigger = new Map<object, number>();

	for (const trigger of triggers) {
		const group = trigger.dataset.lightboxGroup ?? "";
		const triggerPhotos: LightboxPhoto[] = trigger.dataset.lightboxPhotos
			? JSON.parse(trigger.dataset.lightboxPhotos)
			: [
					{
						src: trigger.dataset.lightboxSrc ?? "",
						alt: trigger.dataset.lightboxAlt ?? "",
					},
				];

		const groupPhotos = photosByGroup.get(group) ?? [];
		startIndexByTrigger.set(trigger, groupPhotos.length);
		groupPhotos.push(...triggerPhotos);
		photosByGroup.set(group, groupPhotos);
	}

	return { photosByGroup, startIndexByTrigger };
}

export type LightboxHandlers = {
	init: () => void;
	destroy: () => void;
	open: (group: string, index: number, trigger: HTMLElement) => void;
	close: () => void;
	step: (delta: number) => void;
	isOpen: () => boolean;
};

/**
 * Wires a lightbox dialog to its `[data-lightbox-trigger]` elements.
 * Opens the trigger's group at its index; closes on overlay click,
 * `[data-lightbox-close]` click and Escape; traps Tab focus inside
 * `[data-lightbox-panel]` while open; locks body scroll and returns focus
 * to the trigger on close. The image is cleared on close so reopening a
 * different group cannot flash the previous photo while it loads.
 */
export function createLightboxHandlers(
	lightbox: HTMLElement,
	triggers: HTMLElement[],
): LightboxHandlers {
	const { photosByGroup, startIndexByTrigger } = buildLightboxGroups(triggers);
	const panel = lightbox.querySelector<HTMLElement>("[data-lightbox-panel]");
	const img = lightbox.querySelector<HTMLImageElement>("[data-lightbox-img]");
	const closeBtn = lightbox.querySelector<HTMLElement>("[data-lightbox-close]");
	const prevBtn = lightbox.querySelector<HTMLElement>("[data-lightbox-prev]");
	const nextBtn = lightbox.querySelector<HTMLElement>("[data-lightbox-next]");
	let photos: LightboxPhoto[] = [];
	let index = 0;
	let lastTrigger = triggers[0];

	function isOpen() {
		return lightbox.dataset.open === "true";
	}

	function show() {
		if (!img) return;
		img.src = photos[index].src;
		img.alt = photos[index].alt;
	}

	function open(group: string, i: number, trigger: HTMLElement) {
		photos = photosByGroup.get(group) ?? [];
		index = i;
		lastTrigger = trigger;
		show();
		lightbox.dataset.open = "true";
		lightbox.classList.remove("hidden");
		lightbox.classList.add("flex");
		lockScroll();
		closeBtn?.focus();
	}

	function close() {
		if (!isOpen()) return;
		// Clear the image while hidden: a lingering src would render the old
		// photo until the next selection finishes loading.
		img?.removeAttribute("src");
		if (img) img.alt = "";
		lightbox.dataset.open = "false";
		lightbox.classList.remove("flex");
		lightbox.classList.add("hidden");
		unlockScroll();
		lastTrigger?.focus();
	}

	function step(delta: number) {
		index = (index + delta + photos.length) % photos.length;
		show();
	}

	function onTriggerClick(this: HTMLElement) {
		open(
			this.dataset.lightboxGroup ?? "",
			startIndexByTrigger.get(this) ?? 0,
			this,
		);
	}

	function onPrevClick() {
		step(-1);
	}

	function onNextClick() {
		step(1);
	}

	function handleOutsideClick(event: MouseEvent) {
		const target = event.target as Node | null;
		if (!isOpen() || !target || !panel) return;
		if (!panel.contains(target)) close();
	}

	function handleKeydown(event: KeyboardEvent) {
		if (!isOpen()) return;
		if (event.key === "Escape") {
			event.preventDefault();
			close();
			return;
		}
		if (event.key === "ArrowLeft") step(-1);
		if (event.key === "ArrowRight") step(1);
		if (panel) trapFocusTab(event, panel);
	}

	function init() {
		triggers.forEach((trigger) => {
			trigger.addEventListener("click", onTriggerClick);
		});
		prevBtn?.addEventListener("click", onPrevClick);
		nextBtn?.addEventListener("click", onNextClick);
		closeBtn?.addEventListener("click", close);
		lightbox.addEventListener("click", handleOutsideClick);
		document.addEventListener("keydown", handleKeydown);
	}

	function destroy() {
		triggers.forEach((trigger) => {
			trigger.removeEventListener("click", onTriggerClick);
		});
		prevBtn?.removeEventListener("click", onPrevClick);
		nextBtn?.removeEventListener("click", onNextClick);
		closeBtn?.removeEventListener("click", close);
		lightbox.removeEventListener("click", handleOutsideClick);
		document.removeEventListener("keydown", handleKeydown);
	}

	return { init, destroy, open, close, step, isOpen };
}
