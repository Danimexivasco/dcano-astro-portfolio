import { routes } from "@features/navigation";
import type { Params } from "astro";
import {
	DEFAULT_LOCALE,
	LANGUAGES,
	type Lang,
	SHOW_DEFAULT_LANGUAGE,
} from "./constants";
import { ui } from "./ui";

type RouteMap = Record<string, string>;

type TranslatePathFn = (path: string | undefined, lang?: Lang) => string;

type TranslationFn = (key: keyof (typeof ui)[Lang]) => string;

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

function resolveLang(params: Params): Lang {
	return (params.lang ?? DEFAULT_LOCALE) as Lang;
}

export function useTranslations(params: Params): TranslationFn {
	const language = resolveLang(params);
	return function t(key: keyof (typeof ui)[Lang]) {
		return ui[language][key] || ui[DEFAULT_LOCALE][key];
	};
}

export function getRouteFromUrl(url: URL): string | undefined {
	const pathname = new URL(url).pathname;
	const parts = pathname.split("/").filter(Boolean);

	if (parts.length === 0) {
		return "/"; // main home route
	}

	const currentLang = getLangFromUrl(url);
	if (parts.length === 1 && parts[0] === currentLang) {
		return "/"; // language home route, e.g. /es
	}

	const routeSegment = parts.length === 1 ? parts[0] : parts[1];

	if (!routeSegment) {
		return "/";
	}

	if (DEFAULT_LOCALE === currentLang) {
		const route = routes[DEFAULT_LOCALE] as RouteMap;
		return route[routeSegment] !== undefined ? route[routeSegment] : "/";
	}

	const getKeyByValue = (obj: RouteMap, value: string): string | undefined => {
		return Object.keys(obj).find((key) => obj[key] === value);
	};

	const reversedKey = getKeyByValue(
		routes[currentLang] as RouteMap,
		routeSegment,
	);

	if (reversedKey !== undefined) {
		return reversedKey;
	}

	return "/";
}

export function useTranslatedPath(params: Params): TranslatePathFn {
	const language = resolveLang(params);
	return function translatePath(
		path: string | undefined,
		lang: Lang = language,
	) {
		if (!path) {
			path = "/";
		}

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

export function createLanguagePickerHandlers(picker: Element | string) {
	const pickerEl =
		typeof picker === "string"
			? document.querySelector<HTMLDivElement>(`#${picker}`)
			: (picker as HTMLDivElement);
	const button = pickerEl?.querySelector("button");
	const list = pickerEl?.querySelector("ul");

	function togglePicker() {
		if (!button || !list) return;
		const isExpanded = button.getAttribute("aria-expanded") === "true";
		button.setAttribute("aria-expanded", String(!isExpanded));
		list.classList.toggle("hidden");
	}

	function closePicker() {
		if (!button || !list) return;
		button.setAttribute("aria-expanded", "false");
		list.classList.add("hidden");
	}

	function handleOutsideClick(e: MouseEvent) {
		const target = e.target as Node;
		if (pickerEl && !pickerEl.contains(target)) {
			closePicker();
		}
	}

	function handleLinkClick(link: HTMLAnchorElement) {
		const isSelected = link.getAttribute("data-is-selected") === "true";
		if (isSelected) {
			closePicker();
		}
	}

	function init() {
		button?.addEventListener("click", (e) => {
			e.stopPropagation();
			togglePicker();
		});

		document.addEventListener("click", handleOutsideClick);

		list?.querySelectorAll("a").forEach((link) => {
			link.addEventListener("click", () => handleLinkClick(link));
		});
	}

	return {
		init,
		togglePicker,
		closePicker,
		handleOutsideClick,
		handleLinkClick,
	};
}
