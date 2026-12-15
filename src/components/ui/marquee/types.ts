import type { HTMLAttributes } from "astro/types";

export type MarqueeDirection = "left" | "right";

export type MarqueeItemData = {
	src?: string;
	srcDark?: string;
	alt?: string;
	label?: string;
	href?: string;
	/** Flatten the logo to a single tone via CSS filters. */
	mono?: boolean;
};

export type MarqueeRow = {
	items: MarqueeItemData[];
	direction: MarqueeDirection;
	speed?: number;
};

export type MarqueeProps = {
	rows: MarqueeRow[];
	class?: string;
};

export type MarqueeItemProps = {
	src?: string;
	srcDark?: string;
	alt?: string;
	label?: string;
	as?: "div" | "a";
	href?: string;
	mono?: boolean;
	class?: string;
} & HTMLAttributes<"div">;
