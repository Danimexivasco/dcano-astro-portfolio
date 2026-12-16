import type { HTMLAttributes } from "astro/types";

export type CalloutProps = {
	variant?: CalloutVariant;
	title: string;
	class?: string;
} & HTMLAttributes<"aside">;

export type CalloutVariant = "warning";
