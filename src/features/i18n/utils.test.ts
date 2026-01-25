import { defaultLang, type Lang, routes, ui } from "./ui";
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

	it("falls back to defaultLang when language is invalid", () => {
		const url = new URL("https://dcano.dev/xx/about");
		expect(getLangFromUrl(url)).toBe(defaultLang);
	});
});

describe("useTranslations", () => {
	it("returns translated string for given key", () => {
		console.log("defaultLang", defaultLang);
		const t = useTranslations(defaultLang);
		const key = Object.keys(
			ui[defaultLang],
		)[0] as keyof (typeof ui)[typeof defaultLang];
		console.log("key", key);

		expect(t(key)).toBeDefined();
	});

	it("falls back to default language if key is missing", () => {
		const t = useTranslations(defaultLang);
		// @ts-expect-error Not existing key
		expect(t("nonExistingKey")).toBeUndefined();
	});
});

describe("getRouteFromUrl", () => {
	it("returns route for default language", () => {
		const key = Object.keys(
			routes[defaultLang],
		)[0] as keyof (typeof routes)[typeof defaultLang];
		const path = routes[defaultLang][key];

		const url = new URL(`https://dcano.dev/${defaultLang}/${path}`);
		expect(getRouteFromUrl(url)).toBe(path);
	});

	it("returns undefined for unknown route", () => {
		const url = new URL(`https://dcano.dev/${defaultLang}/unknown`);
		expect(getRouteFromUrl(url)).toBeUndefined();
	});
});

describe("useTranslatedPath", () => {
	it("returns translated path for non-default language", () => {
		const lang =
			Object.keys(routes).find((lang) => lang !== defaultLang) ?? defaultLang;
		const key = Object.keys(routes[defaultLang])[0];

		const translate = useTranslatedPath(lang as Lang);
		const result = translate(`/${key}`);

		expect(result).toContain(`/${lang}`);
	});

	it("keeps default language behavior when showDefaultLang is false", () => {
		const translate = useTranslatedPath(defaultLang);
		const result = translate("/home");

		expect(result).toContain("/home");
	});
});
