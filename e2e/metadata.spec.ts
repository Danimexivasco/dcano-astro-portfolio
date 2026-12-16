import { expect, test } from "@playwright/test";

test.describe("Page metadata", () => {
	test("home links the web app manifest, icons and theme colors", async ({
		page,
	}) => {
		await page.goto("/");

		await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
			"href",
			"/manifest.webmanifest",
		);
		await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
			"href",
			"/icons/apple-touch-icon.png",
		);
		await expect(
			page.locator('meta[name="theme-color"][media*="dark"]'),
		).toHaveAttribute("content", "#191919");
		await expect(
			page.locator('meta[name="theme-color"][media*="light"]'),
		).toHaveAttribute("content", "#fbfbfb");
	});

	test("home exposes canonical and social meta", async ({ page }) => {
		await page.goto("/");

		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
			"href",
			"https://dcano.dev/",
		);
		await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
			"content",
			"Dcano | Engineering Pixel Precision.",
		);
		await expect(
			page.locator('meta[property="og:description"]'),
		).toHaveAttribute(
			"content",
			"Senior Software Engineer with 7+ years building scalable web architectures, clean code, and pixel-perfect interfaces. View case studies and architecture specs.",
		);
		await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
			"content",
			"https://dcano.dev/og/default.png",
		);
		await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
			"content",
			"summary_large_image",
		);
	});

	test("spanish home gets the spanish locale", async ({ page }) => {
		await page.goto("/es/");

		await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
			"content",
			"es_ES",
		);
		await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
			"content",
			"Dcano | Ingeniería con precisión de píxel.",
		);
	});

	test("every page ships the Person + WebSite JSON-LD", async ({ page }) => {
		await page.goto("/");

		const raw = await page
			.locator('script[type="application/ld+json"]')
			.textContent();
		const schema = JSON.parse(raw ?? "");
		const [person, website] = schema["@graph"];

		expect(schema["@context"]).toBe("https://schema.org");
		expect(person["@type"]).toBe("Person");
		expect(person.name).toBe("Daniel Cano");
		expect(website["@type"]).toBe("WebSite");
		expect(website.inLanguage).toBe("en");
	});

	test("manifest, icons, og image, robots and sitemap are served", async ({
		request,
	}) => {
		for (const path of [
			"/manifest.webmanifest",
			"/icons/icon-192.png",
			"/icons/icon-512.png",
			"/icons/icon-maskable-192.png",
			"/icons/apple-touch-icon.png",
			"/og/default.png",
			"/robots.txt",
			"/sitemap-index.xml",
		]) {
			const response = await request.get(path);
			expect(response.ok(), `${path} should be served`).toBeTruthy();
		}

		const manifest = await (await request.get("/manifest.webmanifest")).json();
		expect(manifest.name).toContain("Dcano");
		expect(
			manifest.icons.some(
				(icon: { purpose: string }) => icon.purpose === "maskable",
			),
		).toBeTruthy();
	});

	test("project detail uses a raster og:image and locale alternates", async ({
		page,
	}) => {
		await page.goto("/projects/cwa");

		await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
			"content",
			"https://dcano.dev/images/projects/cwa.webp",
		);
		await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
			"content",
			"Dcano | Corona Warn App — Contact-Tracing App Platform",
		);
		await expect(
			page.locator('link[rel="alternate"][hreflang="es"]'),
		).toHaveAttribute("href", "https://dcano.dev/es/proyectos/cwa");
		await expect(
			page.locator('link[rel="alternate"][hreflang="x-default"]'),
		).toHaveAttribute("href", "https://dcano.dev/projects/cwa");
	});

	test("project detail falls back to the brand og image when no raster media", async ({
		page,
	}) => {
		// avrios has no media at all
		await page.goto("/projects/avrios");

		await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
			"content",
			"https://dcano.dev/og/default.png",
		);
	});
});
