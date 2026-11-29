import type { Lang } from "@features/i18n";

export const RESUMES = {
	en: {
		href: "/resumes/daniel-cano-en-cv.pdf",
		filename: "daniel-cano-en-cv.pdf",
	},
	es: {
		href: "/resumes/daniel-cano-es-cv.pdf",
		filename: "daniel-cano-es-cv.pdf",
	},
} as const satisfies Record<Lang, { href: string; filename: string }>;

/** Keep this in sync with the menu's base classes: it opens downward (`top-full mt-1`)
 * and right-aligned from `md`. `positionMenu` only overrides inline when needed. */
const VIEWPORT_MARGIN = 8;

export function createResumeMenuHandlers(menu: Element | string) {
	const menuEl =
		typeof menu === "string"
			? document.querySelector<HTMLDivElement>(`#${menu}`)
			: (menu as HTMLDivElement);
	const button = menuEl?.querySelector("button");
	const list = menuEl?.querySelector("ul");

	function isOpen() {
		return button?.getAttribute("aria-expanded") === "true";
	}

	function positionMenu() {
		if (!list) return;
		// Reset overrides so the measurement reflects the default placement
		list.style.top = "";
		list.style.bottom = "";
		list.style.left = "";
		list.style.right = "";
		list.style.marginTop = "";
		list.style.marginBottom = "";
		const rect = list.getBoundingClientRect();
		if (rect.right > window.innerWidth - VIEWPORT_MARGIN) {
			list.style.left = "auto";
			list.style.right = "0";
		}
		if (rect.bottom > window.innerHeight - VIEWPORT_MARGIN) {
			list.style.top = "auto";
			list.style.bottom = "100%";
			list.style.marginTop = "0";
			list.style.marginBottom = "4px";
		}
	}

	function openMenu() {
		if (!button || !list) return;
		button.setAttribute("aria-expanded", "true");
		list.classList.remove("hidden");
		positionMenu();
	}

	function closeMenu() {
		if (!button || !list) return;
		button.setAttribute("aria-expanded", "false");
		list.classList.add("hidden");
	}

	function toggleMenu() {
		if (isOpen()) {
			closeMenu();
			return;
		}
		openMenu();
	}

	function handleOutsideClick(event: MouseEvent) {
		const target = event.target as Node | null;
		if (menuEl && target && !menuEl.contains(target)) {
			closeMenu();
		}
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key !== "Escape" || !isOpen()) return;
		event.preventDefault();
		closeMenu();
		button?.focus();
	}

	function handleLinkClick() {
		closeMenu();
	}

	function onButtonClick() {
		toggleMenu();
	}

	function init() {
		button?.addEventListener("click", onButtonClick);
		document.addEventListener("click", handleOutsideClick);
		document.addEventListener("keydown", handleKeydown);
		list?.querySelectorAll("a").forEach((link) => {
			link.addEventListener("click", handleLinkClick);
		});
	}

	function destroy() {
		button?.removeEventListener("click", onButtonClick);
		document.removeEventListener("click", handleOutsideClick);
		document.removeEventListener("keydown", handleKeydown);
		list?.querySelectorAll("a").forEach((link) => {
			link.removeEventListener("click", handleLinkClick);
		});
	}

	return {
		init,
		destroy,
		toggleMenu,
		openMenu,
		closeMenu,
		handleOutsideClick,
		handleKeydown,
		handleLinkClick,
	};
}
