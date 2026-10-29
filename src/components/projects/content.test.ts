import { describe, expect, it } from "vitest";

const modules = import.meta.glob("/src/content/projects/**/*.mdx");

function slugsIn(locale: string): string[] {
	return Object.keys(modules)
		.filter((path) => path.includes(`/projects/${locale}/`))
		.map((path) => path.split(`/projects/${locale}/`)[1].replace(/\.mdx$/, ""))
		.sort();
}

describe("projects content", () => {
	it("keeps en and es entry slugs in sync", () => {
		const enSlugs = slugsIn("en");
		expect(enSlugs.length).toBeGreaterThan(0);
		expect(slugsIn("es")).toEqual(enSlugs);
	});
});
