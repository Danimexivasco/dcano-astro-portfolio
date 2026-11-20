import { expect, test } from "@playwright/test";

test.describe("readings modal", () => {
	test("opens from the reading card on the English about page", async ({
		page,
	}) => {
		await page.goto("/about");
		const trigger = page.locator("#readings-trigger");
		const modal = page.locator("#readings-modal");

		await expect(modal).toBeHidden();
		await trigger.click();
		await expect(modal).toBeVisible();
		await expect(
			modal.getByText("Nineteen Eighty-Four (1984), George Orwell"),
		).toBeVisible();
		await expect(
			modal.getByText("Africanus: Son of the Consul, Santiago Posteguillo"),
		).toBeVisible();
		await expect(modal.getByText("Currently reading")).toBeVisible();

		await modal.getByRole("button", { name: "Close" }).click();
		await expect(modal).toBeHidden();
	});

	test("shows the Spanish reading list with translated labels", async ({
		page,
	}) => {
		await page.goto("/es/sobre-mi");
		await page.locator("#readings-trigger").click();
		const modal = page.locator("#readings-modal");

		await expect(modal).toBeVisible();
		await expect(
			modal.getByText("Un mundo feliz, Aldous Huxley"),
		).toBeVisible();
		await expect(modal.getByText("Leyendo actualmente")).toBeVisible();
	});
});
