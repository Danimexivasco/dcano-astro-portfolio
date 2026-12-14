// @ts-check
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import mailObfuscation from "astro-mail-obfuscation";

import { DEFAULT_LOCALE, LOCALES } from "./src/features/i18n/constants";

// https://astro.build/config
export default defineConfig({
	site: "https://dcano.dev",
	vite: {
		plugins: [tailwindcss()],
	},
	i18n: {
		locales: [...LOCALES],
		defaultLocale: DEFAULT_LOCALE,
		routing: {
			prefixDefaultLocale: false,
		},
	},
	fonts: [
		{
			provider: fontProviders.fontsource(),
			name: "Inter",
			cssVariable: "--font-inter",
			display: "swap",
		},
		{
			provider: fontProviders.fontsource(),
			name: "JetBrains Mono",
			cssVariable: "--font-jetbrains-mono",
			display: "swap",
		},
	],
	integrations: [
		mdx(),
		mailObfuscation(),
		// design-system pages are noindex; keep them out of the sitemap too
		sitemap({
			filter: (page) => {
				const path = new URL(page).pathname.replace(/\/+$/, "");
				return (
					path !== "/design-system" && path !== "/es/sistema-de-diseno"
				);
			},
		}),
	],
});
