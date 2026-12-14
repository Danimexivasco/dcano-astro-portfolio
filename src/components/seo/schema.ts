import { GITHUB_URL, linkedInUrl } from "@components/social/utils";
import type { Lang } from "@features/i18n";

export type SiteSchemaArgs = {
	lang: Lang;
	/** Absolute site origin, e.g. https://dcano.dev */
	site: string;
};

/**
 * Site-wide structured data (Person + WebSite) rendered on every page.
 * Shortcut: per-page CreativeWork/Breadcrumb schemas are skipped — a
 * portfolio gets ~all of its rich-result value from the Person graph.
 */
export function buildSiteSchema({ lang, site }: SiteSchemaArgs) {
	return {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "Person",
				"@id": `${site}/#person`,
				name: "Daniel Cano",
				url: site,
				jobTitle: "Senior Software Engineer",
				sameAs: [GITHUB_URL, linkedInUrl(lang)],
			},
			{
				"@type": "WebSite",
				"@id": `${site}/#website`,
				url: site,
				name: "Dcano",
				inLanguage: lang,
				publisher: { "@id": `${site}/#person` },
			},
		],
	};
}
