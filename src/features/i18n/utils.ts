import { ui, defaultLang, showDefaultLang, routes, type Lang } from './ui';

type RouteMap = Record<string, string>;

export function getLangFromUrl(url: URL): Lang {
  const [, lang] = url.pathname.split('/');
  if (lang in ui) return lang as Lang;
  return defaultLang as Lang;
} 

export function useTranslations(lang: Lang) {
  return function t(key: keyof (typeof ui)[Lang]) {
    return ui[lang][key] || ui[defaultLang][key];
  }
} 


export function getRouteFromUrl(url: URL): string | undefined {
  const pathname = new URL(url).pathname;
  const parts = pathname?.split('/');
  const path = parts.pop() || parts.pop();

  if (path === undefined) {
    return undefined;
  }

  const currentLang = getLangFromUrl(url);

  if (defaultLang === currentLang) {
    const route = routes[defaultLang] as RouteMap;
    return route[path] !== undefined ? route[path] : undefined;
  }

  const getKeyByValue = (obj: RouteMap, value: string): string | undefined  => {
      return Object.keys(obj).find((key) => obj[key] === value);
  }

  const reversedKey = getKeyByValue(routes[currentLang] as RouteMap, path);

  if (reversedKey !== undefined) {
    return reversedKey;
  }

  return undefined;
}

export function useTranslatedPath(lang: Lang) {
  return function translatePath(path: string, l: Lang = lang) {
    const pathName = path.replaceAll('/', '')
    const hasTranslation = defaultLang !== l && routes[l] !== undefined && (routes[l] as RouteMap)[pathName] !== undefined
    const translatedPath = hasTranslation ? '/' + (routes[l] as RouteMap)[pathName] : path

    return !showDefaultLang && l === defaultLang ? translatedPath : `/${l}${translatedPath}`
  }
}