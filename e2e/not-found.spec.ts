import { expect, test } from "@playwright/test";

test.describe("404 page", () => {
	test("serves English content for unknown routes", async ({ page }) => {
		const response = await page.goto("/this-page-does-not-exist");

		expect(response?.status()).toBe(404);
		await expect(page.locator("html")).toHaveAttribute("lang", "en");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("404");
		await expect(page.getByRole("heading", { level: 2 })).toHaveText(
			"Page not found",
		);
		await expect(
			page.getByText("was moved, renamed, or never existed"),
		).toBeVisible();

		await page.getByRole("link", { name: "Back home" }).click();
		await expect(page).toHaveURL("/");
	});

	test("serves Spanish content for unknown /es/ routes", async ({ page }) => {
		const response = await page.goto("/es/pagina-inexistente");

		expect(response?.status()).toBe(404);
		await expect(page.locator("html")).toHaveAttribute("lang", "es");
		await expect(page).toHaveTitle("Dcano | Página no encontrada");
		await expect(page.getByRole("heading", { level: 2 })).toHaveText(
			"Página no encontrada",
		);
		await expect(
			page.getByText("fue movida, renombrada o nunca existió"),
		).toBeVisible();
	});

	test("language switch keeps the same unknown path", async ({ page }) => {
		const languageLink = page.locator("#site-header [data-lang-switch]");

		await page.goto("/this-page-does-not-exist");
		await languageLink.click();
		await expect(page).toHaveURL("/es/this-page-does-not-exist");
		await expect(page.getByRole("heading", { level: 2 })).toHaveText(
			"Página no encontrada",
		);

		await languageLink.click();
		await expect(page).toHaveURL("/this-page-does-not-exist");
		await expect(page.getByRole("heading", { level: 2 })).toHaveText(
			"Page not found",
		);
	});
});
