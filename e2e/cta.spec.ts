import { expect, test } from "@playwright/test";
import { expectResumeLinks, openResumeMenu } from "./resume-menu";

const enHeadingLine1 = "Ready to build your next";
const enHeadingLine2 = "project together?";
const enBody =
	"I am currently open to high-impact full-time opportunities and select consulting projects.";
const enScheduleLabel = "Schedule a Consultation";
const esHeadingLine1 = "¿Listo para construir tu próximo";
const esHeadingLine2 = "proyecto juntos?";
const esBody =
	"Actualmente estoy abierto a oportunidades de alto impacto a tiempo completo y proyectos de consultoría selectos.";
const esScheduleLabel = "Agenda una consulta";

test.describe("cta section", () => {
	test("renders the English CTA card with the Calendly link and resume menu", async ({
		page,
	}) => {
		await page.goto("/");
		const cta = page.locator("#contact");

		await expect(
			cta.getByRole("heading", { level: 2, name: enHeadingLine1 }),
		).toBeVisible();
		await expect(cta.getByText(enHeadingLine2)).toBeVisible();
		await expect(cta.getByText(enBody)).toBeVisible();

		const scheduleLink = cta.getByRole("link", { name: enScheduleLabel });
		await expect(scheduleLink).toBeVisible();
		await expect(scheduleLink).toHaveAttribute(
			"href",
			"https://calendly.com/dcanodev",
		);
		await expect(scheduleLink).toHaveAttribute("target", "_blank");
		await expect(scheduleLink).toHaveAttribute("rel", "noopener noreferrer");

		const { menuButton, spanishResume } = await expectResumeLinks(cta);

		await page.keyboard.press("Escape");
		await expect(spanishResume).toBeHidden();
		await expect(menuButton).toHaveAttribute("aria-expanded", "false");
		await expect(menuButton).toBeFocused();
	});

	test("keeps both resume menus on the page with unique ids", async ({
		page,
	}) => {
		await page.goto("/");

		await expect(page.locator("#resume-menu")).toHaveCount(1);
		await expect(page.locator("#cta-resume-menu")).toHaveCount(1);
		await expect(page.locator("#resume-menu-list")).toHaveCount(1);
		await expect(page.locator("#cta-resume-menu-list")).toHaveCount(1);
	});

	test("clicking one resume trigger closes the other open menu", async ({
		page,
	}) => {
		await page.goto("/");
		const intro = page.locator("#intro");
		const cta = page.locator("#contact");

		const { menuButton: ctaButton, spanishResume: ctaSpanish } =
			await openResumeMenu(cta);

		const introButton = intro.getByRole("button", {
			name: /download resume|descargar cv/i,
		});
		await introButton.click();

		await expect(ctaSpanish).toBeHidden();
		await expect(ctaButton).toHaveAttribute("aria-expanded", "false");
		await expect(introButton).toHaveAttribute("aria-expanded", "true");
	});

	test("reveals the card from below when scrolled into view", async ({
		page,
	}) => {
		await page.goto("/");
		const cta = page.locator("#contact");
		const card = cta.locator(".cta-card");

		await expect(cta).toHaveAttribute("data-reveal", "pending");
		await cta.scrollIntoViewIfNeeded();
		await expect(cta).toHaveAttribute("data-reveal", "visible");
		// WebKit settles the 600ms reveal a hair off the exact end state (e.g.
		// opacity 0.999789), so assert the end state with a tolerance.
		await expect
			.poll(() =>
				card.evaluate((el) => {
					const style = getComputedStyle(el);
					const y = /matrix\(.*,\s*(-[\d.]+)\)$/.exec(style.transform)?.[1];
					return (
						Number(style.opacity) >= 0.99 && (!y || Math.abs(Number(y)) < 0.5)
					);
				}),
			)
			.toBeTruthy();
	});

	test("renders the Spanish CTA card", async ({ page }) => {
		await page.goto("/es/");
		const cta = page.locator("#contact");

		await expect(
			cta.getByRole("heading", { level: 2, name: esHeadingLine1 }),
		).toBeVisible();
		await expect(cta.getByText(esHeadingLine2)).toBeVisible();
		await expect(cta.getByText(esBody)).toBeVisible();
		await expect(
			cta.getByRole("link", { name: esScheduleLabel }),
		).toHaveAttribute("href", "https://calendly.com/dcanodev");
		await expect(
			cta.getByRole("button", { name: /descargar cv/i }),
		).toBeVisible();
	});
});
