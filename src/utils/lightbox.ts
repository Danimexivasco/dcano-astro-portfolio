/**
 * Groups lightbox triggers by `data-lightbox-group` (empty string = default
 * group) and computes the starting index of each trigger's photos within its
 * group. A trigger without `data-lightbox-photos` contributes a single photo
 * from `data-lightbox-src` / `data-lightbox-alt`.
 */
export type LightboxPhoto = { src: string; alt: string };

type TriggerDataset = {
	lightboxGroup?: string;
	lightboxPhotos?: string;
	lightboxSrc?: string;
	lightboxAlt?: string;
};

export function buildLightboxGroups(triggers: { dataset: TriggerDataset }[]): {
	photosByGroup: Map<string, LightboxPhoto[]>;
	startIndexByTrigger: Map<object, number>;
} {
	const photosByGroup = new Map<string, LightboxPhoto[]>();
	const startIndexByTrigger = new Map<object, number>();

	for (const trigger of triggers) {
		const group = trigger.dataset.lightboxGroup ?? "";
		const triggerPhotos: LightboxPhoto[] = trigger.dataset.lightboxPhotos
			? JSON.parse(trigger.dataset.lightboxPhotos)
			: [
					{
						src: trigger.dataset.lightboxSrc ?? "",
						alt: trigger.dataset.lightboxAlt ?? "",
					},
				];

		const groupPhotos = photosByGroup.get(group) ?? [];
		startIndexByTrigger.set(trigger, groupPhotos.length);
		groupPhotos.push(...triggerPhotos);
		photosByGroup.set(group, groupPhotos);
	}

	return { photosByGroup, startIndexByTrigger };
}
