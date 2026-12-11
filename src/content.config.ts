import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { PROJECT_TYPES } from "./components/projects/constants";

const projects = defineCollection({
	loader: glob({ pattern: "**/*.mdx", base: "./src/content/projects" }),
	schema: z.object({
		logoLight: z.string().optional(),
		logoDark: z.string().optional(),
		logoHeight: z.number().int().positive().optional(),
		agencyLogoHeight: z.number().int().positive().optional(),
		projectType: z.array(z.enum(PROJECT_TYPES)).min(1),
		clientName: z.string(),
		workingYears: z.string(),
		role: z.string(),
		headline: z.string(),
		stack: z.array(z.string()),
		tags: z.array(z.string()).min(3),
		websiteUrl: z.string().url().optional(),
		clientUrl: z.string().url().optional(),
		agencyName: z.string().optional(),
		agencyLogoLight: z.string().optional(),
		agencyLogoDark: z.string().optional(),
		agencyUrl: z.string().url().optional(),
		repoUrl: z.string().url().optional(),
		media: z
			.array(
				z.object({
					type: z.enum(["image", "video"]),
					src: z.string(),
					srcDark: z.string().optional(),
					alt: z.string().optional(),
					poster: z.string().optional(),
					border: z.boolean().default(true),
					og: z.boolean().default(false),
				}),
			)
			.optional(),
		order: z.number().optional(),
	}),
});

export const collections = { projects };
