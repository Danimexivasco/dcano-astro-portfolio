// Regenerates the committed PNG icons (public/icons/) and the default social
// share image (public/og/default.png) from the SVG marks in public/favicon.svg
// and src/components/icons/Logo.astro. Run: node scripts/generate-icons.mjs
import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";

// neutral-900 surface (dark theme) as hex, used for icon and OG backgrounds
const BG = "#191919";

// favicon keeps a prefers-color-scheme <style> for the "dc" glyph; static
// raster renderers apply the light branch, so strip it (the path's own
// fill="white" attribute then applies, which is what we want on the dark bg)
const markSvg = (await readFile("public/favicon.svg", "utf8")).replace(
	/\s*<style>[\s\S]*?<\/style>/,
	"",
);

// re-root an svg at x/y/size, keeping its viewBox so it letterboxes centered
function nested(svg, { x, y, size }) {
	return svg.replace(/<svg([^>]*?)>/, (_match, attrs) => {
		const kept = attrs.replace(/\s(width|height)="[^"]*"/g, "");
		return `<svg${kept} x="${x}" y="${y}" width="${size}" height="${size}">`;
	});
}

async function png(svg, file) {
	await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(file);
}

// square icon: dark bg + brand mark at `ratio` of the canvas (maskable icons
// need the mark inside the central ~55% safe-zone circle)
async function icon(size, ratio, file) {
	const markSize = Math.round(size * ratio);
	const pad = Math.round((size - markSize) / 2);
	await png(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">` +
			`<rect width="${size}" height="${size}" fill="${BG}"/>` +
			nested(markSvg, { x: pad, y: pad, size: markSize }) +
			`</svg>`,
		`public/icons/${file}`,
	);
}

await mkdir("public/icons", { recursive: true });
await mkdir("public/og", { recursive: true });

await icon(192, 0.78, "icon-192.png");
await icon(512, 0.78, "icon-512.png");
await icon(192, 0.55, "icon-maskable-192.png");
await icon(512, 0.55, "icon-maskable-512.png");
await icon(180, 0.72, "apple-touch-icon.png");

// default OG image: full wordmark (dcano + braces) centered on the dark bg.
// The dcano path carries a duplicate fill in the source (currentColor +
// trailing fill="white"; browsers recover, strict XML parsers don't), so drop
// the currentColor one and keep the white.
const logoAstro = await readFile("src/components/icons/Logo.astro", "utf8");
const wordmark = logoAstro
	.match(/<svg[^>]*>([\s\S]*?)<\/svg>/)[1]
	.replace(/fill="currentColor"\s*/g, "");
const logoW = 583; // 381x222 viewBox scaled to 340px tall
const logoH = Math.round((logoW * 222) / 381);
await png(
	`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">` +
		`<rect width="1200" height="630" fill="${BG}"/>` +
		`<svg x="${(1200 - logoW) / 2}" y="${(630 - logoH) / 2}" width="${logoW}" height="${logoH}" viewBox="0 0 381 222" fill="none">` +
		wordmark +
		`</svg></svg>`,
	"public/og/default.png",
);

console.log("generated public/icons/*.png and public/og/default.png");
