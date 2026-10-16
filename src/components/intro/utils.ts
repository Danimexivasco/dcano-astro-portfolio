import type { Lang } from "@features/i18n";

export const GITHUB_URL = "https://github.com/Danimexivasco/";

export const LINKEDIN_URLS = {
	en: "https://www.linkedin.com/in/daniel-cano-bernal/?locale=en-US",
	es: "https://www.linkedin.com/in/daniel-cano-bernal/",
} as const satisfies Record<Lang, string>;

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

// TODO: replace with the real address. The mailto link stays empty until then.
export const INTRO_EMAIL = "";

export function linkedInUrl(lang: Lang): string {
	return LINKEDIN_URLS[lang];
}

export function mailtoUrl(email: string): string {
	return `mailto:${email}`;
}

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

	function openMenu() {
		if (!button || !list) return;
		button.setAttribute("aria-expanded", "true");
		list.classList.remove("hidden");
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

	function onButtonClick(event: MouseEvent) {
		event.stopPropagation();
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
