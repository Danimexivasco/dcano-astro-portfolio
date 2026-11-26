import { expect, test } from "@playwright/test";
import { TRAJECTORY_ITEMS } from "../src/components/trajectory/utils";

test.describe("trajectory section", () => {
	test("renders the four roles in order with the current one marked", async ({
		page,
	}) => {
		await page.goto("/");
		const section = page.locator("#trajectory");

		await expect(
			section.getByRole("heading", { name: "Professional Trajectory" }),
		).toBeVisible();
		const items = section.locator("ol > li");
		await expect(items).toHaveCount(4);
		await expect(items.nth(0)).toContainText("2019 — 2020");
		await expect(items.nth(3)).toContainText("2026 — Present");
	});

	test("staggers items when the section enters the viewport on desktop", async ({
		page,
	}) => {
		await page.goto("/");
		const section = page.locator("#trajectory");
		const items = section.locator("[data-trajectory-item-content]");

		await expect(section).toHaveAttribute("data-reveal", "pending");
		await section.scrollIntoViewIfNeeded();
		await expect(section).toHaveAttribute("data-reveal", "visible");
		await expect(items.first()).toHaveCSS("transition-delay", "0s");
		await expect(items.nth(3)).toHaveCSS("transition-delay", "0.42s");
		await expect(items.last()).toHaveCSS("opacity", "1");
	});

	test("reveals each item independently on mobile", async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto("/");
		const items = page.locator("[data-trajectory-item]");
		const content = page.locator("[data-trajectory-item-content]");

		for (let i = 0; i < 4; i++) {
			await items.nth(i).scrollIntoViewIfNeeded();
			await expect(items.nth(i)).toHaveAttribute("data-reveal", "visible");
		}
		await expect(content.first()).toHaveCSS("transition-delay", "0s, 0s");
		await expect(content.nth(1)).toHaveCSS("transition-delay", "0s, 0s");
		await expect(content.last()).toHaveCSS("opacity", "1");
	});

	test("renders Spanish copy on the es page", async ({ page }) => {
		await page.goto("/es");
		const section = page.locator("#trajectory");

		await expect(
			section.getByRole("heading", { name: "Trayectoria profesional" }),
		).toBeVisible();
		await expect(section.locator("ol > li").nth(3)).toContainText(
			"2026 — Actualidad",
		);
	});

	test("opens a role's main tasks modal and closes it via X, overlay and Escape", async ({
		page,
	}) => {
		await page.goto("/");
		const trigger = page.locator("#trajectory-trigger-santander-indra");
		const modal = page.locator("#trajectory-modal-santander-indra");

		await expect(modal).toBeHidden();

		await trigger.click();
		await expect(modal).toBeVisible();
		await expect(modal).toHaveAttribute("aria-modal", "true");
		const santanderTasks = TRAJECTORY_ITEMS.find(
			(item) => item.id === "santander-indra",
		)?.tasks.length;
		await expect(modal.locator("li")).toHaveCount(santanderTasks ?? 0);
		await expect(trigger).toHaveAttribute("aria-expanded", "true");

		await modal.getByRole("button", { name: "Close" }).click();
		await expect(modal).toBeHidden();
		await expect(trigger).toBeFocused();

		await trigger.click();
		await page.mouse.click(5, 5);
		await expect(modal).toBeHidden();

		await trigger.click();
		await page.keyboard.press("Escape");
		await expect(modal).toBeHidden();
		await expect(trigger).toBeFocused();
	});

	test("traps keyboard focus inside the open modal", async ({ page }) => {
		await page.goto("/");
		const trigger = page.locator("#trajectory-trigger-lawyou");
		const modal = page.locator("#trajectory-modal-lawyou");
		const closeButton = modal.getByRole("button", { name: "Close" });
		const taskList = modal.locator("ul");

		await trigger.click();
		await expect(closeButton).toBeFocused();

		// Shift+Tab wraps to the last focusable element: the scrollable list.
		await page.keyboard.press("Shift+Tab");
		await expect(taskList).toBeFocused();

		await page.keyboard.press("Tab");
		await expect(closeButton).toBeFocused();
	});

	test("lets keyboard users focus and scroll the task list", async ({
		page,
	}) => {
		await page.setViewportSize({ width: 1280, height: 640 });
		await page.goto("/");
		const trigger = page.locator("#trajectory-trigger-santander-indra");
		const modal = page.locator("#trajectory-modal-santander-indra");
		const taskList = modal.locator("ul");

		await expect(taskList).toHaveAttribute("tabindex", "0");

		await trigger.click();
		await taskList.focus();
		await expect(taskList).toBeFocused();

		for (let i = 0; i < 10; i++) {
			await page.keyboard.press("ArrowDown");
		}
		await expect
			.poll(() => taskList.evaluate((el) => el.scrollTop))
			.toBeGreaterThan(0);
	});
});
