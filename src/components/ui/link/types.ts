import type { Lang } from "@features/i18n";

export type LinkVariant = "default" | "underlined" | "muted" | "primary";

export interface LinkProps {
	variant?: LinkVariant;
	href: string;
	external?: boolean;
	noUnderline?: boolean;
	hideIcon?: boolean;
	class?: string;
	lang?: Lang;
	[key: string]: unknown;
}
