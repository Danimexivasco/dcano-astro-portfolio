import { expect, test } from "@playwright/test";

const visibleCards = (page: import("@playwright/test").Page) =>
	page.locator("[data-project-card]:visible");

test.describe("projects page", () => {
	test("renders the hero, every card and the live count", async ({ page }) => {
		await page.goto("/projects");

		await expect(
			page.getByRole("heading", { level: 1, name: "Every project," }),
		).toBeVisible();
		await expect(
			page.getByRole("heading", { level: 2, name: "All Projects" }),
		).toBeVisible();
		await expect(visibleCards(page)).toHaveCount(6);
		await expect(page.getByText("Showing 6 projects")).toBeVisible();
	});

	test("filters by company type with a singular count", async ({ page }) => {
		await page.goto("/projects");

		await page
			.getByRole("group", { name: "Filter projects by company type" })
			.getByRole("button", { name: "Gov", exact: true })
			.click();

		await expect(visibleCards(page)).toHaveCount(1);
		await expect(page.getByText("Showing 1 project")).toBeVisible();
	});

	test("filters by search text and clears back to all", async ({ page }) => {
		await page.goto("/projects");

		const search = page.getByRole("searchbox");
		await search.fill("vimcar");

		await expect(visibleCards(page)).toHaveCount(1);
		await expect(page.getByText("Showing 1 project")).toBeVisible();

		await page.getByRole("button", { name: "Clear search" }).click();

		await expect(search).toHaveValue("");
		await expect(visibleCards(page)).toHaveCount(6);
		await expect(page.getByText("Showing 6 projects")).toBeVisible();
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
		).toHaveCount(6);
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
			page.getByRole("heading", { level: 1, name: "Cada proyecto," }),
		).toBeVisible();
		await expect(
			page.getByRole("heading", { level: 2, name: "Todos los proyectos" }),
		).toBeVisible();
		await expect(page.getByText("Mostrando 6 proyectos")).toBeVisible();

		const search = page.getByRole("searchbox");
		await search.fill("vimcar");
		await expect(visibleCards(page)).toHaveCount(1);
		await expect(page.getByText("Mostrando 1 proyecto")).toBeVisible();
	});
});
