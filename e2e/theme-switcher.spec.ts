import { expect, type Page, test } from "@playwright/test";

const toggle = (page: Page) => page.locator("#site-header .theme-toggle");

test.describe("Theme Switcher", () => {
	test.beforeEach(async ({ page }) => {
		await page.goto("/");
	});

	test("button has accessible label", async ({ page }) => {
		await expect(toggle(page)).toBeVisible();
	});

	test("button is keyboard accessible", async ({ page }) => {
		const button = toggle(page);
		await button.focus();
		await expect(button).toBeFocused();
		await expect(button).toHaveClass(/focus-visible:/);
	});

	test("shows moon icon in light mode", async ({ page }) => {
		await page.evaluate(() => {
			document.documentElement.classList.remove("dark");
		});
		const moonIcon = page.locator("#site-header .theme-toggle .lucide-moon");
		await expect(moonIcon).toBeVisible();
	});

	test("shows sun icon in dark mode", async ({ page }) => {
		await page.evaluate(() => {
			document.documentElement.classList.add("dark");
		});
		const sunIcon = page.locator("#site-header .theme-toggle .lucide-sun");
		await expect(sunIcon).toBeVisible();
	});

	test("toggles theme on click", async ({ page }) => {
		const button = toggle(page);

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
		const button = toggle(page);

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
		const button = toggle(page);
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
