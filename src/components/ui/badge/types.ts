import type { HTMLAttributes } from "astro/types";

export type BadgeProps = {
	variant?: BadgeVariant;
	size?: BadgeSize;
	casing?: BadgeCasing;
	class?: string;
} & HTMLAttributes<"span">;

export type BadgeVariant = "primary" | "muted" | "accent";

export type BadgeSize = "sm" | "md";

export type BadgeCasing = "uppercase" | "normal";
