import type { Lang } from "@features/i18n";

export const GITHUB_URL = "https://github.com/Danimexivasco/";

export const LINKEDIN_URLS = {
	en: "https://www.linkedin.com/in/daniel-cano-bernal/?locale=en-US",
	es: "https://www.linkedin.com/in/daniel-cano-bernal/",
} as const satisfies Record<Lang, string>;

// TODO: replace with the real address. The mailto link stays empty until then.
export const CONTACT_EMAIL = "";

export function linkedInUrl(lang: Lang): string {
	return LINKEDIN_URLS[lang];
}

export function mailtoUrl(email: string): string {
	return `mailto:${email}`;
}
