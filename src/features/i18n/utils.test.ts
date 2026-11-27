import { routes } from "@features/navigation";
import { DEFAULT_LOCALE } from "./constants";
import { ui } from "./ui";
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
		const t = useTranslations({ lang: DEFAULT_LOCALE });
		const key = Object.keys(
			ui[DEFAULT_LOCALE],
		)[0] as keyof (typeof ui)[typeof DEFAULT_LOCALE];

		expect(t(key)).toBeDefined();
	});

	it("falls back to default language if key is missing", () => {
		const t = useTranslations({ lang: DEFAULT_LOCALE });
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

	it("keeps dynamic segments on default language detail pages", () => {
		const url = new URL("https://dcano.dev/projects/lawyou");
		expect(getRouteFromUrl(url)).toBe("projects/lawyou");
	});

	it("keeps dynamic segments on localized detail pages", () => {
		const url = new URL("https://dcano.dev/es/proyectos/lawyou");
		expect(getRouteFromUrl(url)).toBe("projects/lawyou");
	});

	it("keeps default language behavior when SHOW_DEFAULT_LANGUAGE is false", () => {
		const translate = useTranslatedPath({ lang: DEFAULT_LOCALE });
		const result = translate("/home");

		expect(result).toContain("/home");
	});

	it("translates root path for non-default language", () => {
		const translate = useTranslatedPath({ lang: "es" });
		const result = translate("/");

		expect(result).toBe("/es/");
	});

	it("translates the about route", () => {
		const translate = useTranslatedPath({ lang: DEFAULT_LOCALE });

		expect(translate("/about", "es")).toBe("/es/sobre-mi");
		expect(translate("/about")).toBe("/about");
	});

	it("normalizes slash-less route keys to absolute paths", () => {
		const translate = useTranslatedPath({ lang: DEFAULT_LOCALE });

		expect(translate("about")).toBe("/about");
		expect(translate("projects/lawyou")).toBe("/projects/lawyou");
		expect(translate("about", "es")).toBe("/es/sobre-mi");
	});

	it("translates the route segment but keeps the slug", () => {
		const translate = useTranslatedPath({ lang: DEFAULT_LOCALE });

		expect(translate("/projects/lawyou", "es")).toBe("/es/proyectos/lawyou");
	});

	it("round-trips a localized detail page back to the default locale", () => {
		const translate = useTranslatedPath({ lang: "es" });

		expect(translate("/projects/lawyou", DEFAULT_LOCALE)).toBe(
			"/projects/lawyou",
		);
	});
});
