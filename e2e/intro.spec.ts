import { expect, type Locator, test } from "@playwright/test";
import { expectResumeLinks } from "./resume-menu";

const enBio =
	"Senior Software Engineer with 7+ years of experience building scalable architectures";
const esBio =
	"Ingeniero de Software Senior con más de 7 años de experiencia en la construcción de arquitecturas escalables";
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
		await expect(
			intro.getByRole("button", { name: "Copy email" }),
		).toBeVisible();

		await expectDistinctBackground(intro);
		await page.evaluate(() =>
			document.documentElement.classList.remove("dark"),
		);
		await expectDistinctBackground(intro);

		const { menuButton, spanishResume } = await expectResumeLinks(intro);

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
			page.getByRole("heading", { level: 1, name: "Daniel Cano" }),
		).toBeVisible();
		await expect(
			page.getByText(
				"A restless, curious human by nature, constantly evolving and learning.",
			),
		).toBeVisible();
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
			page.getByRole("heading", { level: 1, name: "Daniel Cano" }),
		).toBeVisible();
		await expect(
			page.getByText("Ser humano inquieto y curioso por naturaleza"),
		).toBeVisible();
	});

	test("copy email button copies the address and shows a toast", async ({
		page,
		browserName,
	}) => {
		if (browserName === "chromium") {
			await page
				.context()
				.grantPermissions(["clipboard-read", "clipboard-write"]);
		}
		await page.goto("/");
		const intro = page.locator("#intro");
		const toast = page.locator("[data-toast]");

		await expect(toast).toHaveAttribute("data-visible", "false");
		await intro.getByRole("button", { name: "Copy email" }).click();

		await expect(toast).toHaveAttribute("data-visible", "true");
		await expect(toast).toHaveText("test@example.com copied to clipboard");
		if (browserName === "chromium") {
			const copied = await page.evaluate(() => navigator.clipboard.readText());
			expect(copied).toBe("test@example.com");
		}
		await expect(toast).toHaveAttribute("data-visible", "false", {
			timeout: 5000,
		});
	});

	test("shows the copy email tooltip on hover", async ({ page }) => {
		await page.goto("/");
		const copyButton = page
			.locator("#intro")
			.getByRole("button", { name: "Copy email" });
		await copyButton.hover();

		const tooltip = copyButton.locator("span[aria-hidden='true']");
		await expect(tooltip).toHaveText("Copy email");
		await expect(tooltip).toHaveClass(/group-hover:opacity-100/);
	});

	test("keeps the address out of the raw HTML", async ({ page }) => {
		const response = await page.request.get("/");
		const html = await response.text();
		expect(html).not.toContain("test@example.com");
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
