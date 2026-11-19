import { describe, expect, it } from "vitest";
import { buildLightboxGroups } from "./lightbox";

describe("buildLightboxGroups", () => {
	it("keeps single-photo triggers with no group in one shared group", () => {
		const a = { dataset: { lightboxSrc: "/a.jpg", lightboxAlt: "A" } };
		const b = { dataset: { lightboxSrc: "/b.jpg", lightboxAlt: "B" } };

		const { photosByGroup, startIndexByTrigger } = buildLightboxGroups([a, b]);

		expect(photosByGroup.get("")).toEqual([
			{ src: "/a.jpg", alt: "A" },
			{ src: "/b.jpg", alt: "B" },
		]);
		expect(startIndexByTrigger.get(a)).toBe(0);
		expect(startIndexByTrigger.get(b)).toBe(1);
	});

	it("builds one group entry per trigger carrying multiple photos", () => {
		const trigger = {
			dataset: {
				lightboxGroup: "night-sky",
				lightboxPhotos: JSON.stringify([
					{ src: "/1.jpg", alt: "One" },
					{ src: "/2.jpg", alt: "Two" },
				]),
			},
		};

		const { photosByGroup, startIndexByTrigger } = buildLightboxGroups([
			trigger,
		]);

		expect(photosByGroup.get("night-sky")).toHaveLength(2);
		expect(startIndexByTrigger.get(trigger)).toBe(0);
	});

	it("isolates groups from each other", () => {
		const hero = { dataset: { lightboxSrc: "/hero.jpg", lightboxAlt: "Hero" } };
		const gallery = {
			dataset: {
				lightboxGroup: "night-sky",
				lightboxPhotos: JSON.stringify([{ src: "/sky.jpg", alt: "Sky" }]),
			},
		};

		const { photosByGroup, startIndexByTrigger } = buildLightboxGroups([
			hero,
			gallery,
		]);

		expect(photosByGroup.get("")).toEqual([{ src: "/hero.jpg", alt: "Hero" }]);
		expect(photosByGroup.get("night-sky")).toEqual([
			{ src: "/sky.jpg", alt: "Sky" },
		]);
		expect(startIndexByTrigger.get(gallery)).toBe(0);
	});
});
