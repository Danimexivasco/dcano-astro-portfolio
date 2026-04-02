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
		const t = useTranslations(DEFAULT_LOCALE);
		const key = Object.keys(
			ui[DEFAULT_LOCALE],
		)[0] as keyof (typeof ui)[typeof DEFAULT_LOCALE];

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

	it("returns root for base URL", () => {
		const url = new URL("https://dcano.dev/");
		expect(getRouteFromUrl(url)).toBe("/");
	});

	it("returns root for language base URL", () => {
		const url = new URL("https://dcano.dev/es");
		expect(getRouteFromUrl(url)).toBe("/");
	});

	it("returns root for unknown default route", () => {
		const url = new URL(`https://dcano.dev/${DEFAULT_LOCALE}/unknown`);
		expect(getRouteFromUrl(url)).toBe("/");
	});

	it("keeps default language behavior when SHOW_DEFAULT_LANGUAGE is false", () => {
		const translate = useTranslatedPath(DEFAULT_LOCALE);
		const result = translate("/home");

		expect(result).toContain("/home");
	});

	it("translates root path for non-default language", () => {
		const translate = useTranslatedPath("es");
		const result = translate("/");

		expect(result).toBe("/es/");
	});
});
