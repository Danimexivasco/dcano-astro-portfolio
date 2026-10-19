import type { AstroComponentFactory } from "astro";

export type SocialLinksProps = {
	class?: string;
};

export type SocialLink = {
	href: string;
	label: string;
	external: boolean;
	icon: AstroComponentFactory;
};
