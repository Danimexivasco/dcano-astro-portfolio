/** Reveals marked sections once; each section owns its animation CSS. */
export function initScrollReveal(): () => void {
	const sections = document.querySelectorAll<HTMLElement>(
		"[data-reveal-on-scroll]",
	);
	const revealAll = () => {
		for (const section of sections) section.dataset.reveal = "visible";
	};

	if (
		window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
		typeof IntersectionObserver === "undefined"
	) {
		revealAll();
		return () => {};
	}

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				(entry.target as HTMLElement).dataset.reveal = "visible";
				observer.unobserve(entry.target);
			}
		},
		{ rootMargin: "0px 0px -10%", threshold: 0.15 },
	);

	for (const section of sections) {
		section.dataset.reveal = "pending";
		observer.observe(section);
	}

	return () => observer.disconnect();
}
