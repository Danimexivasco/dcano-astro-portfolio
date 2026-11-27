import { expect, type Page, test } from "@playwright/test";

type HeroContent = {
	heading: string;
	badge: string;
	primaryCta: string;
	secondaryCta: string;
};

const enHero: HeroContent = {
	heading: "Engineering",
	badge: "Senior Software Engineer",
	primaryCta: "View projects",
	secondaryCta: "Professional trajectory",
};

const esHero: HeroContent = {
	heading: "Ingeniería",
	badge: "Ingeniero de Software Senior",
	primaryCta: "Ver proyectos",
	secondaryCta: "Trayectoria profesional",
};

// The header and mobile overlay each render a one-click language link, so
// language links must be scoped to the header picker to stay unambiguous.
// The accessible name is localized, so match on the target language at the end
// ("Switch language to X" / "Cambiar idioma a X").
function languageLink(target: string): RegExp {
	return new RegExp(`${target}$`);
}

async function switchLanguage(page: Page, target: string) {
	const picker = page.locator("#site-header");
	await picker.getByRole("link", { name: languageLink(target) }).click();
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

		test("menu shows a one-click toggle link to the other language", async ({
			page,
		}) => {
			await page.goto("/");
			await expectHero(page, enHero);

			await page.locator("#menu-toggle").click();
			const overlay = page.locator("#mobile-overlay");
			await expect(
				overlay.getByRole("link", { name: languageLink("Español") }),
			).toBeVisible();

			await overlay
				.getByRole("link", { name: languageLink("Español") })
				.click();
			await expectHero(page, esHero);

			await page.locator("#menu-toggle").click();
			await expect(
				overlay.getByRole("link", { name: languageLink("English") }),
			).toBeVisible();
			await overlay
				.getByRole("link", { name: languageLink("English") })
				.click();
			await expectHero(page, enHero);
		});
	});
});
