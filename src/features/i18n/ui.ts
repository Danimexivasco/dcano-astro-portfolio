export const languages = {
  en: 'English',
  es: 'Español',
} as const;

export type Lang = keyof typeof languages;

export const defaultLang = 'en';

export const showDefaultLang = false;

// TODO: Update ui with real terms
export const ui = {
  en: {
    'astro.headline': 'Astro English',
    'nav.home': 'Home',
    'nav.about': 'About',
  },
  es: {
    'astro.headline': 'Astro en español',
    'nav.home': 'Inicio',
    'nav.about': 'Sobre mí',
  },
} as const;

export const routes = {
  en: {
    'projects': 'projects',
  },
  es: {
    'projects': 'proyectos',
  },
}