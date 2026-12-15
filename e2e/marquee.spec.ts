import { expect, type Page, test } from "@playwright/test";

const SAMPLE_MS = 300;
const BOOST_WAIT_MS = 300;
const SETTLE_WAIT_MS = 1600;
// The boost factor is 2.5, but the 300ms speed sample can overlap the boost
// ramp or the settle phase (WebKit delivers scroll events late), so the
// measured ratio dips well below 2.5 — as low as ~1.3. 1.25 still catches a
// missing boost (~1).
const BOOST_FACTOR_MIN = 1.25;
const REVERSE_DIRECTION_WAIT_MS = 150;
const REVERSE_DIRECTION_SAMPLE_MS = 300;
const SUSTAINED_WINDOWS = 8;
const SUSTAINED_WINDOW_MS = 500;
const SUSTAINED_REVERSE_WAIT_MS = 4000;
const MIN_MOTION_PX_S = 5;

/**
 * Mimics dragging the native scrollbar: stepped scroll-position changes that
 * fire "scroll" events only (no wheel/pointer events reach the page).
 */
async function dragScroll(page: Page, deltaY: number): Promise<void> {
	await page.evaluate(async (dy) => {
		const steps = 10;
		for (let i = 0; i < steps; i++) {
			window.scrollBy({ top: dy / steps, left: 0, behavior: "instant" });
			await new Promise<void>((resolve) => {
				requestAnimationFrame(() => resolve());
			});
		}
	}, deltaY);
}

async function sampleRowMotion(page: Page, sampleMs: number): Promise<number> {
	return page.evaluate(async (ms) => {
		const track = document.querySelector("[data-marquee-row]");
		const set = track?.querySelector("[data-marquee-set]");
		if (!track) return 0;

		// The loop wrap resets xPercent by one full set width; filter those jumps.
		const wrapThreshold = (set?.getBoundingClientRect().width ?? 200) / 2;

		const readX = () => {
			const { transform } = getComputedStyle(track);
			if (transform === "none") return 0;
			return new DOMMatrixReadOnly(transform).m41;
		};

		let prev = readX();
		let distance = 0;
		const start = performance.now();

		await new Promise<void>((resolve) => {
			const tick = () => {
				const next = readX();
				const delta = next - prev;
				if (Math.abs(delta) < wrapThreshold) distance += delta;
				prev = next;
				if (performance.now() - start < ms) requestAnimationFrame(tick);
				else resolve();
			};
			requestAnimationFrame(tick);
		});

		const elapsed = performance.now() - start;
		return elapsed > 0 ? (distance / elapsed) * 1000 : 0;
	}, sampleMs);
}

async function measureRowSpeed(page: Page, sampleMs: number): Promise<number> {
	return Math.abs(await sampleRowMotion(page, sampleMs));
}

test.describe("Marquee Section", () => {
	test("renders the heading right-aligned with divider", async ({ page }) => {
		await page.goto("/");

		const heading = page.getByRole("heading", {
			name: "I create attractive websites and smart applications",
		});
		await expect(heading).toBeVisible();

		const headingWrapper = heading.locator("xpath=..");
		await expect(headingWrapper).toHaveClass(/text-right/);

		const divider = page.locator("hr.border-border").first();
		await expect(divider).toBeVisible();
	});

	test("renders three marquee rows with expected directions", async ({
		page,
	}) => {
		await page.goto("/");

		const rows = page.locator("[data-marquee-row]");
		await expect(rows).toHaveCount(3);

		await expect(rows.nth(0)).toHaveAttribute("data-direction", "left");
		await expect(rows.nth(1)).toHaveAttribute("data-direction", "right");
		await expect(rows.nth(2)).toHaveAttribute("data-direction", "right");
	});

	test("third row is faster than the second", async ({ page }) => {
		await page.goto("/");

		const rows = page.locator("[data-marquee-row]");
		const secondSpeed = Number(await rows.nth(1).getAttribute("data-speed"));
		const thirdSpeed = Number(await rows.nth(2).getAttribute("data-speed"));

		expect(thirdSpeed).toBeGreaterThan(secondSpeed);
	});

	test("each row renders items twice for the seamless loop", async ({
		page,
	}) => {
		await page.goto("/");

		const firstRow = page.locator("[data-marquee-row]").first();
		const sets = firstRow.locator("[data-marquee-set]");
		await expect(sets).toHaveCount(2);
		await expect(sets.nth(1)).toHaveAttribute("aria-hidden", "true");

		const items = sets.nth(0).locator("img");
		expect(await items.count()).toBeGreaterThan(0);
	});

	test("swaps to the dark logo variant in dark mode", async ({ page }) => {
		await page.goto("/");

		const set = page
			.locator("[data-marquee-row]")
			.first()
			.locator("[data-marquee-set]")
			.first();
		// Each item renders a tone logo plus a same-src hover overlay; pick the tone img.
		const lightLogo = set.locator('img[src*="cwa-light.svg"]').first();
		const darkLogo = set.locator('img[src*="cwa-dark.svg"]').first();

		// The site defaults to dark mode, so force light first.
		await page.evaluate(() => {
			document.documentElement.classList.remove("dark");
		});

		await expect(lightLogo).toBeVisible();
		await expect(darkLogo).toBeHidden();

		await page.evaluate(() => {
			document.documentElement.classList.add("dark");
		});

		await expect(lightLogo).toBeHidden();
		await expect(darkLogo).toBeVisible();
	});

	test("marquee has no background and fades at the edges", async ({ page }) => {
		await page.goto("/");

		const marquee = page.locator("[data-marquee]");
		await expect(marquee).toHaveClass(/edge-fade/);
		await expect(marquee).toHaveClass(/overflow-hidden/);
	});

	// Do not add a goto("/") before this one: navigating to "/" and away again
	// immediately wedges Playwright's WebKit — the next page's load event never
	// fires and page.goto times out. A cold navigation straight to /es works.
	test("renders the Spanish heading on the es page", async ({ page }) => {
		await page.goto("/es");
		await expect(
			page.getByRole("heading", {
				name: "Creo sitios web atractivos y aplicaciones inteligentes",
			}),
		).toBeVisible();
	});

	test.describe("scroll velocity boost", () => {
		test.use({ reducedMotion: "no-preference" });

		test("boosts row speed when scrolled without wheel events (scrollbar drag)", async ({
			page,
		}) => {
			await page.goto("/");

			const baseline = await measureRowSpeed(page, SAMPLE_MS);
			expect(baseline).toBeGreaterThan(0);

			await dragScroll(page, 400);
			expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

			await page.waitForTimeout(BOOST_WAIT_MS);
			const boosted = await measureRowSpeed(page, SAMPLE_MS);

			expect(boosted).toBeGreaterThan(baseline * BOOST_FACTOR_MIN);
		});

		test("boosts row speed in reverse when scrolled up", async ({ page }) => {
			await page.goto("/");
			await dragScroll(page, 400);
			await page.waitForTimeout(SETTLE_WAIT_MS);

			const baseline = await measureRowSpeed(page, SAMPLE_MS);
			expect(baseline).toBeGreaterThan(0);

			await dragScroll(page, -400);
			expect(await page.evaluate(() => window.scrollY)).toBe(0);

			await page.waitForTimeout(BOOST_WAIT_MS);
			const boosted = await measureRowSpeed(page, SAMPLE_MS);

			expect(boosted).toBeGreaterThan(baseline * BOOST_FACTOR_MIN);

			await page.waitForTimeout(SUSTAINED_REVERSE_WAIT_MS);
			const sustained = await sampleRowMotion(page, SUSTAINED_WINDOW_MS);
			expect(sustained).toBeGreaterThan(MIN_MOTION_PX_S);
		});

		test("keeps moving when scrolled up on a freshly loaded page", async ({
			page,
		}) => {
			await page.goto("/");

			const restingMotion = await sampleRowMotion(page, SAMPLE_MS);
			expect(restingMotion).toBeLessThan(0);

			await page.mouse.move(400, 300);
			await page.mouse.wheel(0, -400);
			expect(await page.evaluate(() => window.scrollY)).toBe(0);

			await page.waitForTimeout(REVERSE_DIRECTION_WAIT_MS);
			const reversedMotion = await sampleRowMotion(
				page,
				REVERSE_DIRECTION_SAMPLE_MS,
			);
			expect(reversedMotion).toBeGreaterThan(MIN_MOTION_PX_S);

			for (let window = 1; window <= SUSTAINED_WINDOWS; window++) {
				const motion = await sampleRowMotion(page, SUSTAINED_WINDOW_MS);
				expect(
					motion,
					`marquee froze during sustained window ${window}`,
				).toBeGreaterThan(MIN_MOTION_PX_S);
			}
		});
	});
});
