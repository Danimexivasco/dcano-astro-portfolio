import { expect, type Page, test } from "@playwright/test";

const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

// list page, its link to a detail page, and the back link on that detail page
const cases = [
	{ list: "/about", detail: "/about/road-trip", back: "Back to about me" },
	{
		list: "/es/sobre-mi",
		detail: "/es/sobre-mi/road-trip",
		back: "Volver a sobre mí",
	},
	{ list: "/projects", detail: "/projects/vimcar", back: "Back to projects" },
];

for (const { list, detail, back } of cases) {
	test(`${list} returns to the same spot after the detail page and back`, async ({
		page,
	}) => {
		await page.goto(list);
		const toDetail = page.locator(`a[href="${detail}"]`).first();
		// instant, so the position is final before the link saves it
		await toDetail.evaluate((el) =>
			el.scrollIntoView({ block: "center", behavior: "instant" }),
		);
		const saved = await scrollY(page);
		expect(saved).toBeGreaterThan(0);

		await toDetail.click();
		await expect(page).toHaveURL(detail);
		await page.getByRole("link", { name: back }).click();

		await expect(page).toHaveURL(list);
		await expect
			.poll(async () => Math.abs((await scrollY(page)) - saved))
			.toBeLessThan(5);
	});
}
