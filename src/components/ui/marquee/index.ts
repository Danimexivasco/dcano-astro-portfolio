export { default as Marquee } from "./Marquee.astro";
export { default as MarqueeItem } from "./MarqueeItem.astro";
export type {
	MarqueeDirection,
	MarqueeItemData,
	MarqueeItemProps,
	MarqueeProps,
	MarqueeRow,
} from "./types";
export {
	DEFAULT_ROW_SPEED,
	getMarqueeItemClasses,
	getMarqueeItemLabelClasses,
	getMarqueeSetClasses,
	resolveRowSpeed,
} from "./utils";
