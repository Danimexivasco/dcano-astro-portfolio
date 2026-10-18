import { expect, type Locator } from "@playwright/test";

export async function openResumeMenu(scope: Locator) {
	const menuButton = scope.getByRole("button", {
		name: /download resume|descargar cv/i,
	});
	const spanishResume = scope.getByRole("menuitem", { name: "Español" });
	await expect(async () => {
		await menuButton.click();
		await expect(spanishResume).toBeVisible({ timeout: 1000 });
	}).toPass();
	await expect(menuButton).toHaveAttribute("aria-expanded", "true");
	return { menuButton, spanishResume };
}

export async function expectResumeLinks(scope: Locator) {
	const { menuButton, spanishResume } = await openResumeMenu(scope);

	await expect(spanishResume).toHaveAttribute(
		"href",
		"/resumes/daniel-cano-es-cv.pdf",
	);
	await expect(spanishResume).toHaveAttribute(
		"download",
		"daniel-cano-es-cv.pdf",
	);

	const englishResume = scope.getByRole("menuitem", { name: "English" });
	await expect(englishResume).toHaveAttribute(
		"href",
		"/resumes/daniel-cano-en-cv.pdf",
	);
	await expect(englishResume).toHaveAttribute(
		"download",
		"daniel-cano-en-cv.pdf",
	);

	return { menuButton, spanishResume, englishResume };
}
