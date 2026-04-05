import { expect, test } from "@playwright/test";

test.describe("i18n", () => {
	test("can navigate between English and Spanish pages", async ({ page }) => {
		await page.goto("/");
		await expect(page.getByText("Inter: Astro site in ENGLISH!")).toBeVisible();

		await page.locator("#language-picker button").click();
		await page.getByRole("link", { name: "Español" }).click();

		await expect(page.getByText("Página de Astro en ESPAÑOL!")).toBeVisible();

		await page.locator("#language-picker button").click();
		await page.getByRole("link", { name: "English" }).click();

		await expect(page.getByText("Inter: Astro site in ENGLISH!")).toBeVisible();
	});
});
