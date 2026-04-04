import { expect, test } from "@playwright/test";

test.describe("Theme Switcher", () => {
	test.beforeEach(async ({ page }) => {
		await page.goto("/");
	});

	test("button has accessible label", async ({ page }) => {
		const button = page.getByLabel("Toggle dark mode");
		await expect(button).toBeVisible();
	});

	test("button is keyboard accessible", async ({ page }) => {
		const button = page.getByLabel("Toggle dark mode");
		await button.focus();
		await expect(button).toBeFocused();
		await expect(button).toHaveClass(/focus-visible:/);
	});

	test("shows moon icon in light mode", async ({ page }) => {
		await page.evaluate(() => {
			document.documentElement.classList.remove("dark");
		});
		const moonIcon = page.locator("#theme-toggle .lucide-moon");
		await expect(moonIcon).toBeVisible();
	});

	test("shows sun icon in dark mode", async ({ page }) => {
		await page.evaluate(() => {
			document.documentElement.classList.add("dark");
		});
		const sunIcon = page.locator("#theme-toggle .lucide-sun");
		await expect(sunIcon).toBeVisible();
	});

	test("toggles theme on click", async ({ page }) => {
		const button = page.getByLabel("Toggle dark mode");

		await page.evaluate(() => {
			document.documentElement.classList.remove("dark");
			localStorage.clear();
		});

		await button.click();

		await expect(page.locator("html")).toHaveClass(/dark/);
		expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe(
			"dark",
		);
	});

	test("toggles from dark to light", async ({ page }) => {
		const button = page.getByLabel("Toggle dark mode");

		await page.evaluate(() => {
			document.documentElement.classList.add("dark");
			localStorage.setItem("theme", "dark");
		});

		await button.click();

		await expect(page.locator("html")).not.toHaveClass(/dark/);
		expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe(
			"light",
		);
	});

	test("sets circle CSS variables on click", async ({ page }) => {
		const button = page.getByLabel("Toggle dark mode");
		await button.click();

		const circleX = await page.evaluate(() =>
			document.documentElement.style.getPropertyValue("--circle-x"),
		);
		const circleY = await page.evaluate(() =>
			document.documentElement.style.getPropertyValue("--circle-y"),
		);

		expect(circleX).toMatch(/\d+(\.\d+)?%/);
		expect(circleY).toMatch(/\d+(\.\d+)?%/);
	});
});
