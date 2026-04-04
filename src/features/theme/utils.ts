import type { Theme } from "./types";

export const THEME_KEY = "theme";

export const THEME_OPTIONS: Record<Theme, Theme> = {
	light: "light",
	dark: "dark",
};

export const applyTheme = (theme: Theme) => {
	if (theme === THEME_OPTIONS.dark) {
		document.documentElement.classList.add(THEME_OPTIONS.dark);
	} else {
		document.documentElement.classList.remove(THEME_OPTIONS.dark);
	}
};

export const toggleTheme = () => {
	const current = document.documentElement.classList.contains(
		THEME_OPTIONS.dark,
	)
		? THEME_OPTIONS.dark
		: THEME_OPTIONS.light;

	const next =
		current === THEME_OPTIONS.dark ? THEME_OPTIONS.light : THEME_OPTIONS.dark;

	localStorage.setItem(THEME_KEY, next);

	if (!document.startViewTransition) {
		applyTheme(next);
		return;
	}

	document.startViewTransition(() => {
		applyTheme(next);
	});
};

export const handleToggle = (e: MouseEvent) => {
	const rect = (e.target as HTMLElement).getBoundingClientRect();
	const x = Number(
		((rect.left + rect.width / 2) / window.innerWidth) * 100,
	).toFixed(2);
	const y = Number(
		((rect.top + rect.height / 2) / window.innerHeight) * 100,
	).toFixed(2);

	document.documentElement.style.setProperty("--circle-x", `${x}%`);
	document.documentElement.style.setProperty("--circle-y", `${y}%`);

	toggleTheme();
};
