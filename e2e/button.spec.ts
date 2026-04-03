import { expect, test } from "@playwright/test";

test.describe("Button Component", () => {
	test.beforeEach(async ({ page }) => {
		await page.goto("/design-system");
	});

	test.describe("Variants", () => {
		test("renders all 5 variant buttons", async ({ page }) => {
			await expect(
				page.getByRole("button", { name: "primary", exact: true }),
			).toBeVisible();
			await expect(
				page.getByRole("button", { name: "secondary", exact: true }),
			).toBeVisible();
			await expect(
				page.getByRole("button", { name: "inverted", exact: true }),
			).toBeVisible();
			await expect(
				page.getByRole("button", { name: "outlined", exact: true }),
			).toBeVisible();
			await expect(
				page.getByRole("button", { name: "outlined-neutral", exact: true }),
			).toBeVisible();
		});

		test("primary variant has correct classes", async ({ page }) => {
			const button = page.getByRole("button", { name: "primary", exact: true });
			await expect(button).toHaveClass(/bg-primary/);
			await expect(button).toHaveClass(/text-bg/);
			await expect(button).toHaveClass(/hover:bg-primary-hover/);
		});

		test("secondary variant has correct classes", async ({ page }) => {
			const button = page.getByRole("button", {
				name: "secondary",
				exact: true,
			});
			await expect(button).toHaveClass(/bg-bg-subtle/);
			await expect(button).toHaveClass(/text-primary/);
		});

		test("outlined variant has transparent background", async ({ page }) => {
			const button = page.getByRole("button", {
				name: "outlined",
				exact: true,
			});
			await expect(button).toHaveClass(/bg-transparent/);
			await expect(button).toHaveClass(/text-primary/);
			await expect(button).toHaveClass(/border-primary/);
		});
	});

	test.describe("Sizes", () => {
		test("renders 3 size buttons in sizes section", async ({ page }) => {
			const sizesSection = page
				.locator(".buttons section")
				.filter({ has: page.locator("h2:text('Sizes')") });
			await expect(sizesSection.getByRole("button")).toHaveCount(3);
		});

		test("size buttons have correct padding classes", async ({ page }) => {
			const sizesSection = page
				.locator(".buttons section")
				.filter({ has: page.locator("h2:text('Sizes')") });
			const buttons = sizesSection.getByRole("button");

			await expect(buttons.nth(0)).toHaveClass(/px-3/);
			await expect(buttons.nth(1)).toHaveClass(/px-4/);
			await expect(buttons.nth(2)).toHaveClass(/px-6/);
		});
	});

	test.describe("States", () => {
		test("enabled button has no disabled attribute", async ({ page }) => {
			const statesSection = page
				.locator(".buttons section")
				.filter({ has: page.locator("h2:text('States')") });
			const defaultButton = statesSection
				.locator(".button-row")
				.first()
				.locator("button");
			await expect(defaultButton).not.toBeDisabled();
		});

		test("disabled button has disabled attribute", async ({ page }) => {
			const disabledButton = page.locator("button[disabled]").first();
			await expect(disabledButton).toHaveAttribute("disabled", "");
		});

		test("disabled button has disabled styling classes", async ({ page }) => {
			const disabledButton = page.locator("button[disabled]").first();
			await expect(disabledButton).toHaveClass(/disabled:opacity-50/);
			await expect(disabledButton).toHaveClass(/disabled:pointer-events-none/);
		});
	});

	test.describe("Keyboard Accessibility", () => {
		test("buttons are focusable via keyboard tab", async ({ page }) => {
			const focusSection = page
				.locator(".buttons section")
				.filter({ has: page.locator("h2:text('States')") });
			const focusButton = focusSection
				.locator(".button-row")
				.nth(2)
				.locator("button");
			await focusButton.focus();
			await expect(focusButton).toBeFocused();
		});

		test("buttons have focus-visible outline classes", async ({ page }) => {
			const button = page.getByRole("button", { name: "primary", exact: true });
			await expect(button).toHaveClass(/focus-visible:outline-2/);
			await expect(button).toHaveClass(/focus-visible:outline-offset-2/);
		});
	});

	test.describe("Polymorphic Rendering", () => {
		test("renders as anchor when as='a'", async ({ page }) => {
			const link = page.getByRole("link", { name: "Go Home" });
			await expect(link).toBeVisible();
			await expect(link).toHaveAttribute("href", "/");
		});
	});

	test.describe("Custom Class Extension", () => {
		test("applies custom class alongside base classes", async ({ page }) => {
			const button = page.getByRole("button", { name: "Full Width Button" });
			await expect(button).toHaveClass(/w-full/);
			await expect(button).toHaveClass(/inline-flex/);
		});
	});

	test.describe("Base Styles", () => {
		test("buttons have flex layout classes", async ({ page }) => {
			const button = page.getByRole("button", { name: "primary", exact: true });
			await expect(button).toHaveClass(/inline-flex/);
			await expect(button).toHaveClass(/items-center/);
			await expect(button).toHaveClass(/justify-center/);
		});

		test("buttons have rounded corners", async ({ page }) => {
			const button = page.getByRole("button", { name: "primary", exact: true });
			await expect(button).toHaveClass(/rounded-lg/);
		});

		test("buttons have transition classes", async ({ page }) => {
			const button = page.getByRole("button", { name: "primary", exact: true });
			await expect(button).toHaveClass(/transition-all/);
			await expect(button).toHaveClass(/duration-200/);
		});

		test("buttons have font-medium class", async ({ page }) => {
			const button = page.getByRole("button", { name: "primary", exact: true });
			await expect(button).toHaveClass(/font-medium/);
		});
	});

	test.describe("Hover Styles", () => {
		test("primary button has hover color class", async ({ page }) => {
			const button = page.getByRole("button", { name: "primary", exact: true });
			await expect(button).toHaveClass(/hover:bg-primary-hover/);
		});

		test("inverted button has hover opacity class", async ({ page }) => {
			const button = page.getByRole("button", {
				name: "inverted",
				exact: true,
			});
			await expect(button).toHaveClass(/hover:opacity-90/);
		});
	});
});
