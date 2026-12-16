/** Reveals marked sections once; each section owns its animation CSS. */
export function initScrollReveal(): () => void {
	const sections = document.querySelectorAll<HTMLElement>(
		"[data-reveal-on-scroll]",
	);
	const reveal = (section: HTMLElement) => {
		section.dataset.reveal = "visible";
		section.dispatchEvent(new Event("scrollreveal"));
	};
	const revealAll = () => {
		for (const section of sections) reveal(section);
	};

	if (
		window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
		typeof IntersectionObserver === "undefined"
	) {
		revealAll();
		return () => {};
	}

	const observers = new Map<number, IntersectionObserver>();
	const getObserver = (threshold: number) => {
		const existing = observers.get(threshold);
		if (existing) return existing;

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;
					reveal(entry.target as HTMLElement);
					observer.unobserve(entry.target);
				}
			},
			// No rootMargin shrink: elements at the very bottom of the page
			// (footer) would never clear their threshold inside a shrunk root.
			{ threshold },
		);
		observers.set(threshold, observer);
		return observer;
	};

	for (const section of sections) {
		section.dataset.reveal = "pending";
		const threshold = Number(section.dataset.revealThreshold ?? 0.15);
		getObserver(threshold).observe(section);
	}

	return () => {
		for (const observer of observers.values()) observer.disconnect();
	};
}
