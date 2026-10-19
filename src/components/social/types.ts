import type { AstroComponentFactory } from "astro";

export type SocialLinksVariant = "plain" | "chip";

export type SocialLinksProps = {
	class?: string;
	variant?: SocialLinksVariant;
};

export type SocialLink = {
	href: string;
	label: string;
	external: boolean;
	icon: AstroComponentFactory;
};
