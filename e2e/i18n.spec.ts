import { expect, test } from "@playwright/test";

test.describe("i18n", () => {
	test("can navigate between English and Spanish pages", async ({ page }) => {
		await page.goto("/");
		await expect(page.getByText("Inter: Astro site in ENGLISH!")).toBeVisible();
		await page.getByRole("link", { name: "Español" }).click();
		await expect(page.getByText("Página de Astro en ESPAÑOL!")).toBeVisible();
		await page.getByRole("link", { name: "English" }).click();
		await expect(page.getByText("Inter: Astro site in ENGLISH!")).toBeVisible();
	});
});

test.describe("theme", () => {
	test("can toggle between light and dark themes", async ({ page }) => {
		await page.goto("/");
		const themeToggle = page.getByRole("button", { name: "Toggle Theme" });
		await expect(page.locator("html")).toHaveClass("dark");
		await themeToggle.click();
		await expect(page.locator("html")).not.toHaveClass("dark");
	});
});
