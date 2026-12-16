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
		await expect(modal.getByText("1984, George Orwell")).toBeVisible();
		await expect(
			modal.getByText("Africanus Trilogy, Santiago Posteguillo"),
		).toBeVisible();
		await expect(modal.getByText("The Cursed Legions")).toBeVisible();
		// exact: the sr-only "Currently reading:" spans per book would also match
		await expect(
			modal.getByText("Currently reading", { exact: true }),
		).toBeVisible();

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
		// exact: the sr-only "Leyendo actualmente:" spans per book would also match
		await expect(
			modal.getByText("Leyendo actualmente", { exact: true }),
		).toBeVisible();
	});
});
