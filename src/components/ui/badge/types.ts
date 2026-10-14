import type { HTMLAttributes } from "astro/types";

export type BadgeProps = {
	variant?: BadgeVariant;
	size?: BadgeSize;
	class?: string;
} & HTMLAttributes<"span">;

export type BadgeVariant = "primary" | "muted";

export type BadgeSize = "sm" | "md";
