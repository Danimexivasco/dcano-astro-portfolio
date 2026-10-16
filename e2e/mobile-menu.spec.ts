import { expect, test } from "@playwright/test";

const MOBILE_VIEWPORT = { width: 375, height: 667 } as const;

test.describe("Mobile menu", () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(MOBILE_VIEWPORT);
		await page.goto("/");
	});

	test("hamburger is the only toggle and is visible on mobile", async ({
		page,
	}) => {
		const toggles = page.locator("#menu-toggle");
		await expect(toggles).toHaveCount(1);
		await expect(toggles).toBeVisible();
	});

	test("starts closed and inert", async ({ page }) => {
		const overlay = page.locator("#mobile-overlay");
		await expect(overlay).toHaveAttribute("data-open", "false");
		await expect(overlay).toHaveAttribute("inert", "");
	});

	test("opens on hamburger click, focus moves to close button", async ({
		page,
	}) => {
		const overlay = page.locator("#mobile-overlay");
		const toggle = page.locator("#menu-toggle");
		const close = page.locator("#menu-close");

		await toggle.click();

		await expect(overlay).toHaveAttribute("data-open", "true");
		await expect(overlay).not.toHaveAttribute("inert", "");
		await expect(toggle).toHaveAttribute("aria-expanded", "true");
		await expect(close).toBeFocused();
	});

	test("closes via X button and restores focus to toggle", async ({ page }) => {
		const toggle = page.locator("#menu-toggle");
		const close = page.locator("#menu-close");
		const overlay = page.locator("#mobile-overlay");

		await toggle.focus();
		await toggle.click();
		await expect(close).toBeFocused();

		await close.click();

		await expect(overlay).toHaveAttribute("data-open", "false");
		await expect(overlay).toHaveAttribute("inert", "");
		await expect(toggle).toHaveAttribute("aria-expanded", "false");
		await expect(toggle).toBeFocused();
	});

	test("closes on Escape", async ({ page }) => {
		const overlay = page.locator("#mobile-overlay");
		const toggle = page.locator("#menu-toggle");

		await toggle.click();
		await expect(overlay).toHaveAttribute("data-open", "true");

		await page.keyboard.press("Escape");

		await expect(overlay).toHaveAttribute("data-open", "false");
		await expect(overlay).toHaveAttribute("inert", "");
	});

	test("closes on backdrop tap but not on panel content click", async ({
		page,
	}) => {
		const overlay = page.locator("#mobile-overlay");
		const toggle = page.locator("#menu-toggle");

		await toggle.click();
		await expect(overlay).toHaveAttribute("data-open", "true");

		await overlay.click({ position: { x: 5, y: 5 } });
		await expect(overlay).toHaveAttribute("data-open", "false");

		await toggle.click();
		await expect(overlay).toHaveAttribute("data-open", "true");
		// Wait for the 300ms fade-in so the nav is hit-testable.
		await expect(overlay).toHaveCSS("opacity", "1");

		// The nav's center lands on a link, which intentionally closes the menu
		// and navigates. Click the <ul> beside the first (centered) item instead:
		// the event target is the ul, not the overlay, so the menu must stay open.
		const ul = overlay.locator("nav ul");
		const firstItem = overlay.locator("nav li").first();
		const [ulBox, itemBox] = await Promise.all([
			ul.boundingBox(),
			firstItem.boundingBox(),
		]);
		if (!ulBox || !itemBox) throw new Error("mobile nav layout not found");
		await ul.click({
			position: {
				x: (itemBox.x - ulBox.x) / 2,
				y: itemBox.y - ulBox.y + itemBox.height / 2,
			},
		});
		await expect(overlay).toHaveAttribute("data-open", "true");
	});
});
