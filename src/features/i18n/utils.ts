import {
	DEFAULT_LOCALE,
	LANGUAGES,
	type Lang,
	SHOW_DEFAULT_LANGUAGE,
} from "./constants";
import { routes, ui } from "./ui";

type RouteMap = Record<string, string>;

export function getStaticPathsForDynamicRoute() {
	const langs = Object.keys(LANGUAGES).filter(
		(lang) => SHOW_DEFAULT_LANGUAGE || lang !== DEFAULT_LOCALE,
	);
	return langs.map((lang) => ({ params: { lang } }));
}

export function getLangFromUrl(url: URL): Lang {
	const [, lang] = url.pathname.split("/");
	if (lang in ui) return lang as Lang;
	return DEFAULT_LOCALE as Lang;
}

export function useTranslations(language: Lang) {
	return function t(key: keyof (typeof ui)[Lang]) {
		return ui[language][key] || ui[DEFAULT_LOCALE][key];
	};
}

export function getRouteFromUrl(url: URL): string | undefined {
	const pathname = new URL(url).pathname;
	const parts = pathname?.split("/");
	const path = parts.pop() || parts.pop();

	if (path === undefined) {
		return undefined;
	}

	const currentLang = getLangFromUrl(url);

	if (DEFAULT_LOCALE === currentLang) {
		const route = routes[DEFAULT_LOCALE] as RouteMap;
		return route[path] !== undefined ? route[path] : undefined;
	}

	const getKeyByValue = (obj: RouteMap, value: string): string | undefined => {
		return Object.keys(obj).find((key) => obj[key] === value);
	};

	const reversedKey = getKeyByValue(routes[currentLang] as RouteMap, path);

	if (reversedKey !== undefined) {
		return reversedKey;
	}

	return undefined;
}

export function useTranslatedPath(language: Lang) {
	return function translatePath(
		path: string | undefined,
		lang: Lang = language,
	) {
		if (!path) return path;
		console.log("path", path);
		console.log("lang", lang);
		const pathName = path.replaceAll("/", "");
		const hasTranslation =
			DEFAULT_LOCALE !== lang &&
			routes[lang] !== undefined &&
			(routes[lang] as RouteMap)[pathName] !== undefined;
		const translatedPath = hasTranslation
			? `/${(routes[lang] as RouteMap)[pathName]}`
			: path;

		return !SHOW_DEFAULT_LANGUAGE && lang === DEFAULT_LOCALE
			? translatedPath
			: `/${lang}${translatedPath}`;
	};
}
