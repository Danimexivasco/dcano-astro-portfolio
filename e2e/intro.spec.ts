import { expect, type Locator, test } from "@playwright/test";

const enBio =
	"Senior Frontend Developer with more than 6 years of experience building scalable architectures";
const esBio =
	"Desarrollador Frontend Senior con más de 6 años de experiencia en la construcción de arquitecturas escalables";
const enHeading = "Hi, I'm Daniel";
const esHeading = "Hola, soy Daniel";

async function expectDistinctBackground(intro: Locator) {
	const colors = await intro.evaluate((el) => ({
		section: getComputedStyle(el).backgroundColor,
		body: getComputedStyle(document.body).backgroundColor,
	}));
	expect(colors.section).not.toBe(colors.body);
	expect(colors.section).not.toBe("rgba(0, 0, 0, 0)");
}

async function openResumeMenu(intro: Locator) {
	const menuButton = intro.getByRole("button", {
		name: /Download resume|Descargar CV/,
	});
	const spanishResume = intro.getByRole("menuitem", { name: "Español" });
	await expect(async () => {
		await menuButton.click();
		await expect(spanishResume).toBeVisible({ timeout: 1000 });
	}).toPass();
	await expect(menuButton).toHaveAttribute("aria-expanded", "true");
	return { menuButton, spanishResume };
}

test.describe("intro section", () => {
	test("renders the English intro, resume menu, and about page", async ({
		page,
	}) => {
		await page.goto("/");
		const intro = page.locator("#intro");

		await expect(
			intro.getByRole("heading", { level: 2, name: enHeading }),
		).toBeVisible();
		await expect(intro.getByText(enBio)).toBeVisible();

		const avatar = intro.getByRole("img", { name: "Portrait of Daniel Cano" });
		await expect(avatar).toBeVisible();
		await expect(avatar).toHaveAttribute("width", "160");
		await expect(avatar).toHaveAttribute("height", "160");

		await expect(intro.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
			"href",
			"https://www.linkedin.com/in/daniel-cano-bernal/?locale=en-US",
		);
		await expect(intro.getByRole("link", { name: "GitHub" })).toHaveAttribute(
			"href",
			"https://github.com/Danimexivasco/",
		);
		await expect(intro.getByRole("link", { name: "Email" })).toHaveAttribute(
			"href",
			"mailto:",
		);

		await expectDistinctBackground(intro);
		await page.evaluate(() =>
			document.documentElement.classList.remove("dark"),
		);
		await expectDistinctBackground(intro);

		const { menuButton, spanishResume } = await openResumeMenu(intro);
		await expect(spanishResume).toHaveAttribute(
			"href",
			"/resumes/daniel-cano-es-cv.pdf",
		);
		await expect(spanishResume).toHaveAttribute(
			"download",
			"daniel-cano-es-cv.pdf",
		);
		const englishResume = intro.getByRole("menuitem", { name: "English" });
		await expect(englishResume).toHaveAttribute(
			"href",
			"/resumes/daniel-cano-en-cv.pdf",
		);
		await expect(englishResume).toHaveAttribute(
			"download",
			"daniel-cano-en-cv.pdf",
		);

		await intro.getByRole("heading", { name: enHeading }).click();
		await expect(spanishResume).toBeHidden();
		await expect(menuButton).toHaveAttribute("aria-expanded", "false");

		await menuButton.click();
		await expect(spanishResume).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(spanishResume).toBeHidden();
		await expect(menuButton).toBeFocused();

		await intro.getByRole("link", { name: "About me" }).click();
		await expect(page).toHaveURL("/about");
		await expect(
			page.getByRole("heading", { level: 1, name: "About" }),
		).toBeVisible();
		await expect(page.getByText("This page is coming soon.")).toBeVisible();
	});

	test("renders the Spanish intro and about page", async ({ page }) => {
		await page.goto("/es/");
		const intro = page.locator("#intro");

		await expect(
			intro.getByRole("heading", { level: 2, name: esHeading }),
		).toBeVisible();
		await expect(intro.getByText(esBio)).toBeVisible();
		await expect(intro.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
			"href",
			"https://www.linkedin.com/in/daniel-cano-bernal/",
		);
		await expect(
			intro.getByRole("button", { name: "Descargar CV" }),
		).toBeVisible();

		await intro.getByRole("link", { name: "Sobre mí" }).click();
		await expect(page).toHaveURL("/es/sobre-mi");
		await expect(
			page.getByRole("heading", { level: 1, name: "Sobre mí" }),
		).toBeVisible();
		await expect(
			page.getByText("Esta página estará disponible pronto."),
		).toBeVisible();
	});

	test("language picker keeps the about route", async ({ page }) => {
		await page.goto("/about");
		const pickerButton = page.locator("#site-header .language-picker button");
		const spanish = page.getByRole("link", { name: "Español" });
		await expect(async () => {
			await pickerButton.click();
			await expect(spanish).toBeVisible({ timeout: 1000 });
		}).toPass();
		await expect(spanish).toHaveAttribute("href", "/es/sobre-mi");
	});
});
