export const LOCALES = ["en", "es"] as const;

export const DEFAULT_LOCALE = "en";

export const LANGUAGES = {
	en: "English",
	es: "Español",
} as const;

export const SHOW_DEFAULT_LANGUAGE = false;

export type Lang = keyof typeof LANGUAGES;
