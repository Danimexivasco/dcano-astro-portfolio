/** Counts [data-count-up] values up from 0 once they enter the viewport;
    values without digits (e.g. "♾️") are left untouched. */
export function initCountUp(): void {
	const stats = document.querySelectorAll<HTMLElement>("[data-count-up]");
	if (
		stats.length === 0 ||
		window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
		typeof IntersectionObserver === "undefined"
	) {
		return;
	}

	const DURATION = 1200;

	const animate = (el: HTMLElement) => {
		const match = el.textContent?.match(/^(\d+)(.*)$/);
		if (!match) return;
		const target = Number(match[1]);
		const suffix = match[2];
		const start = performance.now();
		const tick = (now: number) => {
			const progress = Math.min((now - start) / DURATION, 1);
			// Ease-out cubic: fast start, gentle landing.
			const eased = 1 - (1 - progress) ** 3;
			el.textContent = `${Math.round(target * eased)}${suffix}`;
			if (progress < 1) requestAnimationFrame(tick);
		};
		requestAnimationFrame(tick);
	};

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				animate(entry.target as HTMLElement);
				observer.unobserve(entry.target);
			}
		},
		{ threshold: 0.5 },
	);

	for (const stat of stats) observer.observe(stat);
}
