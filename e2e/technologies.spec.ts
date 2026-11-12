import { expect, test } from "@playwright/test";

test.describe("technologies section", () => {
	test("renders 4 rows of 6 icons with English labels", async ({ page }) => {
		await page.goto("/");
		const section = page.locator("#technologies");

		await expect(
			section.getByText("Mainly working with", { exact: true }),
		).toBeVisible();
		await expect(
			section.getByText("And also managing", { exact: true }),
		).toBeVisible();

		const rows = section.locator("ul.grid");
		await expect(rows).toHaveCount(4);
		for (let i = 0; i < 4; i++) {
			await expect(rows.nth(i).locator("img:visible")).toHaveCount(6);
		}
	});

	test("reveals labels and icon columns when scrolled into view", async ({
		page,
	}) => {
		await page.goto("/");
		const section = page.locator("#technologies");
		const labels = section.locator("[data-tech-label]");
		const icons = section.locator("[data-tech-icon]");

		await expect(section).toHaveAttribute("data-reveal", "pending");
		await section.scrollIntoViewIfNeeded();
		await expect(section).toHaveAttribute("data-reveal", "visible");
		await expect(labels.last()).toHaveCSS("opacity", "1");
		await expect(icons.first()).toHaveCSS("opacity", "1");
		await expect(icons.nth(5)).toHaveCSS("opacity", "1");
	});

	test("reveals each label before its icons on mobile", async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto("/");
		const section = page.locator("#technologies");
		const rows = section.locator("[data-tech-row]");
		const labels = section.locator("[data-tech-label]");
		const icons = section.locator("[data-tech-icon]");

		for (let i = 0; i < 4; i++) {
			await rows.nth(i).scrollIntoViewIfNeeded();
			await expect(rows.nth(i)).toHaveAttribute("data-reveal", "visible");
		}
		await expect(labels.nth(0)).toHaveCSS("transition-delay", "0s, 0s");
		await expect(icons.nth(0)).toHaveCSS("transition-delay", "0.45s");
		await expect(labels.nth(1)).toHaveCSS("transition-delay", "0s, 0s");
		await expect(icons.nth(6)).toHaveCSS("transition-delay", "0.45s");
		await expect(labels.last()).toHaveCSS("opacity", "1");
		await expect(icons.nth(23)).toHaveCSS("opacity", "1");
	});

	test("shows the tech name as a tooltip on hover", async ({ page }) => {
		await page.goto("/");
		const reactIcon = page.locator('#technologies img[alt="React"]:visible');
		await reactIcon.hover();

		const tooltip = reactIcon
			.locator("xpath=..")
			.locator("span[aria-hidden='true']");
		await expect(tooltip).toHaveText("React");
		await expect(tooltip).toHaveClass(/group-hover:opacity-100/);
	});

	test("renders Spanish labels on the es page", async ({ page }) => {
		await page.goto("/es");
		const section = page.locator("#technologies");

		await expect(
			section.getByText("Con lo que más trabajo", { exact: true }),
		).toBeVisible();
		await expect(
			section.getByRole("button", { name: "Ver todas" }),
		).toBeVisible();
	});

	test("unlock all opens the modal and closes via X and overlay", async ({
		page,
	}) => {
		await page.goto("/");
		const unlock = page.getByRole("button", { name: "See all" });
		const modal = page.locator("#technologies-modal");

		await expect(modal).toBeHidden();

		await unlock.click();
		await expect(modal).toBeVisible();
		await expect(modal).toHaveAttribute("aria-modal", "true");
		await expect(modal.locator("li")).toHaveCount(49);
		await expect(modal.locator("section[data-tech-section]")).toHaveCount(9);
		await expect(modal.getByRole("heading", { name: "Core" })).toBeVisible();
		await expect(modal.getByRole("heading", { name: "Other" })).toBeVisible();
		await expect(
			modal.locator("li", { hasText: "TanStack Query" }),
		).toBeVisible();

		await modal.getByRole("button", { name: "Close" }).click();
		await expect(modal).toBeHidden();

		await unlock.click();
		await expect(modal).toBeVisible();
		await page.mouse.click(5, 5);
		await expect(modal).toBeHidden();
	});

	test("Escape closes the modal and returns focus to the trigger", async ({
		page,
	}) => {
		await page.goto("/");
		const unlock = page.getByRole("button", { name: "See all" });
		const modal = page.locator("#technologies-modal");

		await unlock.click();
		await page.keyboard.press("Escape");

		await expect(modal).toBeHidden();
		await expect(unlock).toBeFocused();
	});

	test("traps keyboard focus inside the modal", async ({ page }) => {
		await page.goto("/");
		const unlock = page.getByRole("button", { name: "See all" });
		const modal = page.locator("#technologies-modal");
		const closeButton = modal.getByRole("button", { name: "Close" });
		const filter = modal.locator("[data-modal-filter]");

		await unlock.click();
		await expect(closeButton).toBeFocused();

		await page.keyboard.press("Tab");
		await expect(filter).toBeFocused();

		await page.keyboard.press("Tab");
		await expect(closeButton).toBeFocused();

		await page.keyboard.press("Shift+Tab");
		await expect(filter).toBeFocused();
	});

	test("Ctrl/Cmd+K focuses the filter only while the modal is open", async ({
		page,
	}) => {
		await page.goto("/");
		const unlock = page.getByRole("button", { name: "See all" });
		const filter = page.locator("#technologies-modal [data-modal-filter]");

		await page.keyboard.press("ControlOrMeta+K");
		await expect(filter).not.toBeFocused();

		await unlock.click();
		await page.keyboard.press("ControlOrMeta+K");
		await expect(filter).toBeFocused();
	});

	test("filters technologies by text and resets the filter on close", async ({
		page,
	}) => {
		await page.goto("/");
		const unlock = page.getByRole("button", { name: "See all" });
		const modal = page.locator("#technologies-modal");
		const filter = modal.locator("[data-modal-filter]");

		await unlock.click();
		await expect(modal.locator("li")).toHaveCount(49);

		await filter.fill("zod");
		await expect(modal.locator("li:visible")).toHaveCount(1);
		await expect(
			modal.locator("section[data-tech-section]:visible"),
		).toHaveCount(1);
		await expect(modal.locator("li", { hasText: "Zod" })).toBeVisible();

		await filter.fill("");
		await expect(modal.locator("li:visible")).toHaveCount(49);

		await filter.fill("no-match-xyz");
		await expect(modal.locator("li:visible")).toHaveCount(0);
		await expect(
			modal.locator("section[data-tech-section]:visible"),
		).toHaveCount(0);

		await modal.getByRole("button", { name: "Close" }).click();
		await expect(modal).toBeHidden();

		await unlock.click();
		await expect(filter).toHaveValue("");
		await expect(modal.locator("li:visible")).toHaveCount(49);
	});
});
