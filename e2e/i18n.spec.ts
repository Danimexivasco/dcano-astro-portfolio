import { expect, test } from "@playwright/test";

test.describe("i18n", () => {
	test("can navigate between English and Spanish pages", async ({ page }) => {
		await page.goto("/");
		await expect(page.getByText("Inter: Astro site in ENGLISH!")).toBeVisible();

		await page.locator("#site-header .language-picker button").click();
		await page.getByRole("link", { name: "Español" }).click();

		await expect(page.getByText("Página de Astro en ESPAÑOL!")).toBeVisible();

		// Retry the open click: the picker script can attach after the SSR markup is visible,
		// so a single click may land before the dropdown is wired and leave it closed.
		const pickerButton = page.locator("#site-header .language-picker button");
		const englishLink = page.getByRole("link", { name: "English" });
		await expect(async () => {
			await pickerButton.click();
			await expect(englishLink).toBeVisible({ timeout: 1000 });
		}).toPass();
		await englishLink.click();

		await expect(page.getByText("Inter: Astro site in ENGLISH!")).toBeVisible();
	});
});
