import { expect, test } from "@playwright/test";

test.describe("footer", () => {
	test("renders the English footer with credit and social links", async ({
		page,
	}) => {
		await page.goto("/");
		const footer = page.locator("footer");

		await expect(footer).toBeVisible();
		await expect(footer).toContainText("Made with");
		await expect(footer).toContainText("by @danimexivasco");
		const heart = footer.locator("svg.lucide-heart");
		await expect(heart).toBeVisible();
		await expect(heart).toHaveClass(/text-primary/);
		await expect(
			footer.getByRole("link", { name: "LinkedIn" }),
		).toHaveAttribute(
			"href",
			"https://www.linkedin.com/in/daniel-cano-bernal/?locale=en-US",
		);
		await expect(footer.getByRole("link", { name: "GitHub" })).toHaveAttribute(
			"href",
			"https://github.com/Danimexivasco/",
		);
		await expect(
			footer.getByRole("button", { name: "Copy email" }),
		).toBeVisible();
	});

	test("renders the Spanish footer", async ({ page }) => {
		await page.goto("/es/");
		const footer = page.locator("footer");

		await expect(footer).toBeVisible();
		await expect(footer).toContainText("Hecho con");
		await expect(footer).toContainText("por @danimexivasco");
		await expect(footer.locator("svg.lucide-heart")).toBeVisible();
		await expect(
			footer.getByRole("link", { name: "LinkedIn" }),
		).toHaveAttribute(
			"href",
			"https://www.linkedin.com/in/daniel-cano-bernal/",
		);
		await expect(footer.getByRole("link", { name: "GitHub" })).toHaveAttribute(
			"href",
			"https://github.com/Danimexivasco/",
		);
		await expect(
			footer.getByRole("button", { name: "Copiar correo" }),
		).toBeVisible();
	});

	test("plays the heart animation when the user reaches the end of the page", async ({
		page,
	}) => {
		await page.setViewportSize({ width: 1280, height: 1000 });
		await page.goto("/");
		const footer = page.locator("footer");
		const heart = footer.locator("svg.lucide-heart");
		const likeButton = footer.getByRole("button", { name: "Like" });

		await expect(footer).toHaveAttribute("data-reveal", "pending");
		await page.evaluate(() =>
			window.scrollTo({
				top: document.documentElement.scrollHeight,
				behavior: "instant",
			}),
		);
		await expect(footer).toHaveAttribute("data-reveal", "visible");
		await expect(heart).toHaveClass(/like-animation/);
		await expect(heart).toBeInViewport();
		await expect(likeButton).toHaveAttribute("data-liked", "true");
		await expect(heart).not.toHaveCSS("fill", "none");
	});

	test("toggles the like heart animation on click", async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 1000 });
		await page.goto("/");
		const footer = page.locator("footer");
		const likeButton = footer.getByRole("button", { name: "Like" });
		const heart = likeButton.locator("svg.lucide-heart");

		await expect(likeButton).toHaveAttribute("aria-pressed", "false");
		await expect(likeButton).toHaveAttribute("data-liked", "false");
		await expect(heart).toHaveClass(/fill-none/);

		// Reaching the end of the page auto-likes the heart.
		await page.evaluate(() =>
			window.scrollTo({
				top: document.documentElement.scrollHeight,
				behavior: "instant",
			}),
		);
		await expect(likeButton).toHaveAttribute("aria-pressed", "true");
		await expect(likeButton).toHaveAttribute("data-liked", "true");

		await likeButton.click();
		await expect(likeButton).toHaveAttribute("aria-pressed", "false");
		await expect(likeButton).toHaveAttribute("data-liked", "false");
		await expect(heart).toHaveClass(/like-animation/);

		await likeButton.click();
		await expect(likeButton).toHaveAttribute("aria-pressed", "true");
		await expect(likeButton).toHaveAttribute("data-liked", "true");
	});
});
