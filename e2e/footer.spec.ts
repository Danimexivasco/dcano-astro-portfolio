import { expect, test } from "@playwright/test";

const currentYear = new Date().getFullYear();

test.describe("footer", () => {
	test("renders the English footer with copyright and social links", async ({
		page,
	}) => {
		await page.goto("/");
		const footer = page.locator("footer");

		await expect(footer).toBeVisible();
		await expect(footer).toContainText(`© ${currentYear} @danimexivasco.`);
		await expect(footer).toContainText("Made with");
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
		await expect(footer.getByRole("link", { name: "Email" })).toHaveAttribute(
			"href",
			"mailto:",
		);
	});

	test("renders the Spanish footer", async ({ page }) => {
		await page.goto("/es/");
		const footer = page.locator("footer");

		await expect(footer).toBeVisible();
		await expect(footer).toContainText(`© ${currentYear} @danimexivasco.`);
		await expect(footer).toContainText("Hecho con");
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
			footer.getByRole("link", { name: "Correo electrónico" }),
		).toHaveAttribute("href", "mailto:");
	});
});
