import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// shortcut: counts are read from source frontmatter, not the built page, when to upgrade if projects move to a remote source
const projectsDir = "src/content/projects/en";
const projectFiles = readdirSync(projectsDir).filter((f) => f.endsWith(".mdx"));
const totalProjects = projectFiles.length;
const typesIn = (f: string) =>
	(
		readFileSync(`${projectsDir}/${f}`, "utf8").match(
			/projectType:\n((?:\s+- .*\n)+)/,
		)?.[1] ?? ""
	)
		.split("\n")
		.map((line) => line.trim().replace(/^-\s*/, ""))
		.filter(Boolean);
const countByType = (type: string) =>
	projectFiles.filter((f) => typesIn(f).includes(type)).length;
const govCount = countByType("gov");
const showing = (n: number) => `Showing ${n} project${n === 1 ? "" : "s"}`;
const mostrando = (n: number) => `Mostrando ${n} proyecto${n === 1 ? "" : "s"}`;

const visibleCards = (page: import("@playwright/test").Page) =>
	page.locator("[data-project-card]:visible");

test.describe("projects page", () => {
	test("renders the hero, every card and the live count", async ({ page }) => {
		await page.goto("/projects");

		await expect(
			page.getByRole("heading", { level: 1, name: "Turning ideas" }),
		).toBeVisible();
		await expect(
			page.getByRole("heading", { level: 2, name: "All Projects" }),
		).toBeVisible();
		await expect(visibleCards(page)).toHaveCount(totalProjects);
		await expect(page.getByText(showing(totalProjects))).toBeVisible();
	});

	test("filters by project type and shows the matching count", async ({
		page,
	}) => {
		await page.goto("/projects");

		await page
			.getByRole("group", { name: "Filter projects by project type" })
			.getByRole("button", { name: "Gov", exact: true })
			.click();

		await expect(visibleCards(page)).toHaveCount(govCount);
		await expect(page.getByText(showing(govCount))).toBeVisible();
	});

	test("filters by search text and clears back to all", async ({ page }) => {
		await page.goto("/projects");

		const search = page.getByRole("searchbox");
		await search.fill("vimcar");

		await expect(visibleCards(page)).toHaveCount(1);
		await expect(page.getByText("Showing 1 project")).toBeVisible();

		await page.getByRole("button", { name: "Clear search" }).click();

		await expect(search).toHaveValue("");
		await expect(visibleCards(page)).toHaveCount(totalProjects);
		await expect(page.getByText(showing(totalProjects))).toBeVisible();
	});

	test("Ctrl/Cmd+K focuses the search input and shows the shortcut hint", async ({
		page,
	}) => {
		await page.goto("/projects");

		await expect(page.locator("[data-search-shortcut]")).toBeVisible();
		await page.keyboard.press("ControlOrMeta+K");

		await expect(page.getByRole("searchbox")).toBeFocused();
	});

	test("shows an empty state when nothing matches", async ({ page }) => {
		await page.goto("/projects");

		await page.getByRole("searchbox").fill("zzzzz");

		await expect(visibleCards(page)).toHaveCount(0);
		await expect(page.locator("[data-projects-empty]")).toBeVisible();
		await expect(
			page.getByText("No projects match your filters."),
		).toBeVisible();
	});

	test("links every card to its project details", async ({ page }) => {
		await page.goto("/projects");

		await expect(
			page.getByRole("link", { name: "Project Details" }),
		).toHaveCount(totalProjects);
	});

	test("links the client name to its details and keeps its color on hover", async ({
		page,
	}) => {
		await page.goto("/projects");

		const client = page.getByRole("link", { name: "Santander", exact: true });
		const color = await client.evaluate((el) => getComputedStyle(el).color);
		await client.hover();
		await expect(client).toHaveCSS("color", color);

		await client.click();

		await expect(page).toHaveURL(/\/projects\/santander$/);
	});

	test("renders a project detail page with core info", async ({ page }) => {
		await page.goto("/projects/lawyou");

		await expect(
			page.getByRole("heading", {
				level: 1,
				name: "Legal Case Management & Workflow Automation",
			}),
		).toBeVisible();
		const client = page.getByRole("link", { name: "Lawyou", exact: true });
		await expect(client).toBeVisible();
		await expect(client).toHaveAttribute("href", "https://lawyoulegal.com/");
		await expect(
			page.getByRole("heading", { name: "About the client" }),
		).toBeVisible();
	});

	test("styles markdown links in the project body as links", async ({
		page,
	}) => {
		await page.goto("/projects/vimcar");

		const link = page.getByRole("link", { name: "Careers", exact: true });
		await expect(link).toBeVisible();

		const decoration = await link.evaluate(
			(el) => getComputedStyle(el).textDecorationLine,
		);
		expect(decoration).toContain("underline");
	});

	test("keeps a single detail nav card to one column instead of full width", async ({
		page,
	}) => {
		await page.goto("/projects/santander");

		const nav = page.getByRole("navigation", { name: "Project navigation" });
		await expect(nav.getByRole("link")).toHaveCount(1);

		const navBox = await nav.boundingBox();
		const cardBox = await nav.getByRole("link").boundingBox();
		expect(navBox?.width).toBeTruthy();
		expect(cardBox?.width ?? 0).toBeLessThan((navBox?.width ?? 0) * 0.75);
	});

	test("is reachable from the header navigation", async ({ page }) => {
		await page.goto("/");

		await page
			.getByRole("navigation", { name: "Main navigation" })
			.getByRole("link", { name: "Projects" })
			.click();

		await expect(page).toHaveURL(/\/projects$/);
		await expect(
			page.getByRole("heading", { level: 2, name: "All Projects" }),
		).toBeVisible();
	});

	test("renders the spanish locale", async ({ page }) => {
		await page.goto("/es/proyectos");

		await expect(
			page.getByRole("heading", {
				level: 1,
				name: "Convertir ideas en software que funciona.",
			}),
		).toBeVisible();
		await expect(
			page.getByRole("heading", { level: 2, name: "Todos los proyectos" }),
		).toBeVisible();
		await expect(page.getByText(mostrando(totalProjects))).toBeVisible();

		const search = page.getByRole("searchbox");
		await search.fill("vimcar");
		await expect(visibleCards(page)).toHaveCount(1);
		await expect(page.getByText(mostrando(1))).toBeVisible();
	});
});

test.describe("project detail logos", () => {
	test("shows client and agency as linked, titled logos in the metadata", async ({
		page,
	}) => {
		await page.goto("/projects/santander");

		const client = page.getByRole("link", { name: "Santander", exact: true });
		await expect(client).toBeVisible();
		await expect(client).toHaveAttribute("title", "Santander");
		await expect(client).toHaveAttribute("href", "https://www.santander.com");
		// no external-link arrow inside logo links
		await expect(client.locator("svg")).toHaveCount(0);
		const logoBox = await client.getByRole("img").boundingBox();
		expect(logoBox?.height).toBe(25);

		await expect(
			page.getByRole("link", { name: "Indra", exact: true }),
		).toBeVisible();
	});

	test("shows the logo in the media column for projects without a client row", async ({
		page,
	}) => {
		await page.goto("/projects/cve-depguard-cli");

		await expect(
			page.getByRole("img", { name: "CVE DepGuard CLI logo" }),
		).toBeVisible();
	});

	test("lets frontmatter override the client logo height", async ({ page }) => {
		await page.goto("/projects/hacienda");

		const box = await page
			.getByRole("img", { name: "DGPE", exact: true })
			.boundingBox();
		expect(box?.height).toBe(40);
	});
});
