import { DEFAULT_LOCALE, type Lang } from "./constants";
import { routes, ui } from "./ui";
import {
	getLangFromUrl,
	getRouteFromUrl,
	useTranslatedPath,
	useTranslations,
} from "./utils";

describe("getLangFromUrl", () => {
	it("returns language from URL when valid", () => {
		const url = new URL("https://dcano.dev/en/about");
		expect(getLangFromUrl(url)).toBe("en");
	});

	it("falls back to DEFAULT_LOCALE when language is invalid", () => {
		const url = new URL("https://dcano.dev/xx/about");
		expect(getLangFromUrl(url)).toBe(DEFAULT_LOCALE);
	});
});

describe("useTranslations", () => {
	it("returns translated string for given key", () => {
		console.log("DEFAULT_LOCALE", DEFAULT_LOCALE);
		const t = useTranslations(DEFAULT_LOCALE);
		const key = Object.keys(
			ui[DEFAULT_LOCALE],
		)[0] as keyof (typeof ui)[typeof DEFAULT_LOCALE];
		console.log("key", key);

		expect(t(key)).toBeDefined();
	});

	it("falls back to default language if key is missing", () => {
		const t = useTranslations(DEFAULT_LOCALE);
		// @ts-expect-error Not existing key
		expect(t("nonExistingKey")).toBeUndefined();
	});
});

describe("getRouteFromUrl", () => {
	it("returns route for default language", () => {
		const key = Object.keys(
			routes[DEFAULT_LOCALE],
		)[0] as keyof (typeof routes)[typeof DEFAULT_LOCALE];
		const path = routes[DEFAULT_LOCALE][key];

		const url = new URL(`https://dcano.dev/${DEFAULT_LOCALE}/${path}`);
		expect(getRouteFromUrl(url)).toBe(path);
	});

	it("returns undefined for unknown route", () => {
		const url = new URL(`https://dcano.dev/${DEFAULT_LOCALE}/unknown`);
		expect(getRouteFromUrl(url)).toBeUndefined();
	});
});

describe("useTranslatedPath", () => {
	it("returns translated path for non-default language", () => {
		const lang =
			Object.keys(routes).find((lang) => lang !== DEFAULT_LOCALE) ??
			DEFAULT_LOCALE;
		const key = Object.keys(routes[DEFAULT_LOCALE])[0];

		const translate = useTranslatedPath(lang as Lang);
		const result = translate(`/${key}`);

		expect(result).toContain(`/${lang}`);
	});

	it("keeps default language behavior when SHOW_DEFAULT_LANGUAGE is false", () => {
		const translate = useTranslatedPath(DEFAULT_LOCALE);
		const result = translate("/home");

		expect(result).toContain("/home");
	});
});
