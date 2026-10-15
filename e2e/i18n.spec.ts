import { expect, type Page, test } from "@playwright/test";

type HeroContent = {
	heading: string;
	badge: string;
	primaryCta: string;
	secondaryCta: string;
};

const enHero: HeroContent = {
	heading: "Engineering",
	badge: "Senior Frontend Developer",
	primaryCta: "View Case Studies",
	secondaryCta: "Architecture Specs",
};

const esHero: HeroContent = {
	heading: "Ingeniería con",
	badge: "Desarrollador Frontend Senior",
	primaryCta: "Ver casos de estudio",
	secondaryCta: "Especificaciones de arquitectura",
};

async function expectHero(page: Page, hero: HeroContent) {
	await expect(page.getByRole("heading", { level: 1 })).toContainText(
		hero.heading,
	);
	await expect(page.getByText(hero.badge, { exact: true })).toBeVisible();
	await expect(page.getByRole("link", { name: hero.primaryCta })).toBeVisible();
	await expect(
		page.getByRole("link", { name: hero.secondaryCta }),
	).toBeVisible();
}

test.describe("i18n", () => {
	test("can navigate between English and Spanish pages", async ({ page }) => {
		await page.goto("/");
		await expectHero(page, enHero);

		await page.locator("#site-header .language-picker button").click();
		await page.getByRole("link", { name: "Español" }).click();

		await expectHero(page, esHero);

		// Retry the open click: the picker script can attach after the SSR markup is visible,
		// so a single click may land before the dropdown is wired and leave it closed.
		const pickerButton = page.locator("#site-header .language-picker button");
		const englishLink = page.getByRole("link", { name: "English" });
		await expect(async () => {
			await pickerButton.click();
			await expect(englishLink).toBeVisible({ timeout: 1000 });
		}).toPass();
		await englishLink.click();

		await expectHero(page, enHero);
	});
});
