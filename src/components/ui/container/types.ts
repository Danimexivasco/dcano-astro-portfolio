import type { HTMLAttributes } from "astro/types";

export type ContainerProps = {
	as?: ContainerElement;
	class?: string;
} & HTMLAttributes<"div">;

export type ContainerElement = "div" | "section" | "header";
