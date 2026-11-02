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

	test("keeps the overlay visible until navigation completes", async ({
		page,
	}) => {
		await page.evaluate(() => {
			document.addEventListener("click", (event) => {
				const target = event.target;
				if (
					!(target instanceof Element) ||
					!target.closest("#mobile-overlay a")
				) {
					return;
				}
				const overlay = document.getElementById("mobile-overlay");
				sessionStorage.setItem(
					"mobile-menu-navigation-state",
					JSON.stringify({
						opacity: overlay ? getComputedStyle(overlay).opacity : null,
						open: overlay?.dataset.open,
					}),
				);
			});
		});
		const overlay = page.locator("#mobile-overlay");

		await page.locator("#menu-toggle").click();
		await expect(overlay).toHaveCSS("opacity", "1");
		await Promise.all([
			page.waitForURL("**/about"),
			overlay.getByRole("link", { name: "About me", exact: true }).click(),
		]);

		const overlayState = await page.evaluate(() =>
			JSON.parse(
				sessionStorage.getItem("mobile-menu-navigation-state") ?? "null",
			),
		);
		expect(overlayState).toEqual({ opacity: "1", open: "true" });
		await expect(page).toHaveURL(/\/about$/);
		await expect(page.locator("#mobile-overlay")).toHaveAttribute(
			"data-open",
			"false",
		);
	});

	test("locks page scroll while open and restores position on close", async ({
		page,
	}) => {
		const overlay = page.locator("#mobile-overlay");
		const toggle = page.locator("#menu-toggle");
		const close = page.locator("#menu-close");

		await page.evaluate(() => {
			document.documentElement.style.scrollBehavior = "auto";
			window.scrollTo(0, 400);
		});
		const before = await page.evaluate(() => window.scrollY);
		expect(before).toBeGreaterThan(0);

		await toggle.click();
		await expect(overlay).toHaveAttribute("data-open", "true");
		const body = page.locator("body");
		await expect(body).toHaveCSS("position", "fixed");

		// While locked the body is pinned at -scrollY, so the visible content
		// stays where it was. A wheel gesture must not move it.
		const topBefore = await body.evaluate(
			(el) => el.getBoundingClientRect().top,
		);
		await page.mouse.wheel(0, 300);
		expect(await body.evaluate((el) => el.getBoundingClientRect().top)).toBe(
			topBefore,
		);

		await close.click();
		await expect(body).not.toHaveCSS("position", "fixed");
		await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(before);
	});
});
