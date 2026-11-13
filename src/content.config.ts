import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { COMPANY_TYPES } from "./components/projects/constants";

const projects = defineCollection({
	loader: glob({ pattern: "**/*.mdx", base: "./src/content/projects" }),
	schema: z.object({
		hasLogo: z.boolean().default(true),
		logoLight: z.string().optional(),
		logoDark: z.string().optional(),
		companyType: z.array(z.enum(COMPANY_TYPES)).min(1),
		companyName: z.string(),
		workingYears: z.string(),
		role: z.string(),
		headline: z.string(),
		stack: z.array(z.string()),
		tags: z.array(z.string()).min(3),
		websiteUrl: z.string().url().optional(),
		companyUrl: z.string().url().optional(),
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
					alt: z.string().optional(),
					poster: z.string().optional(),
				}),
			)
			.optional(),
		order: z.number().optional(),
	}),
});

export const collections = { projects };
