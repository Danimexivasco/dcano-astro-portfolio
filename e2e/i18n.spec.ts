import { expect, type Page, test } from "@playwright/test";

type HeroContent = {
	heading: string;
	badge: string;
	primaryCta: string;
	secondaryCta: string;
};

const enHero: HeroContent = {
	heading: "Engineering",
	badge: "AI powered Senior Software Engineer",
	primaryCta: "View Case Studies",
	secondaryCta: "Architecture Specs",
};

const esHero: HeroContent = {
	heading: "Ingeniería con",
	badge: "Ingeniero de Software Senior impulsado por IA",
	primaryCta: "Ver casos de estudio",
	secondaryCta: "Especificaciones de arquitectura",
};

// The mobile overlay renders its own toggle link with the same label, so language
// links must be scoped to the header picker to stay unambiguous.
async function switchLanguage(page: Page, label: string) {
	const picker = page.locator("#site-header .language-picker");
	const option = picker.getByRole("link", { name: label });

	// Retry the open click: the picker script can attach after the SSR markup is visible,
	// so a single click may land before the dropdown is wired and leave it closed.
	await expect(async () => {
		await picker.locator("button").click();
		await expect(option).toBeVisible({ timeout: 1000 });
	}).toPass();
	await option.click();
}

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

		await switchLanguage(page, "Español");
		await expectHero(page, esHero);

		await switchLanguage(page, "English");
		await expectHero(page, enHero);
	});

	test.describe("mobile", () => {
		test.beforeEach(async ({ page }) => {
			await page.setViewportSize({ width: 375, height: 667 });
		});

		test("menu shows a single toggle link to the other language", async ({
			page,
		}) => {
			await page.goto("/");
			await expectHero(page, enHero);

			await page.locator("#menu-toggle").click();
			const overlay = page.locator("#mobile-overlay");
			await expect(overlay).toContainText("Español");
			await expect(overlay.getByRole("listbox")).toHaveCount(0);

			await overlay.getByRole("link", { name: "Español" }).click();
			await expectHero(page, esHero);

			await page.locator("#menu-toggle").click();
			await expect(overlay).toContainText("English");
			await overlay.getByRole("link", { name: "English" }).click();
			await expectHero(page, enHero);
		});
	});
});
