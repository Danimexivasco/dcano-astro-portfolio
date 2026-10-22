import type { Lang } from "@features/i18n";

export const GITHUB_URL = "https://github.com/Danimexivasco/";

export const LINKEDIN_URLS = {
	en: "https://www.linkedin.com/in/daniel-cano-bernal/?locale=en-US",
	es: "https://www.linkedin.com/in/daniel-cano-bernal/",
} as const satisfies Record<Lang, string>;

export function linkedInUrl(lang: Lang): string {
	return LINKEDIN_URLS[lang];
}

export type ClipboardLike = {
	writeText: (text: string) => Promise<void>;
};

export type ToastLike = {
	show: (message: string) => void;
};

export type WaitLike = (ms: number) => Promise<void>;

/** Delay between checks while waiting for the obfuscated address. */
export const COPY_EMAIL_WAIT_MS = 50;

/** How many times to re-check a still-hidden address before giving up. */
export const COPY_EMAIL_MAX_ATTEMPTS = 10;

const wait: WaitLike = (ms) =>
	new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Copies the email text found in `source` to the clipboard.
 *
 * The address is obfuscated in HTML and restored by the client runtime a
 * moment after load, so an empty `textContent` is retried briefly before
 * treating it as a failure.
 *
 * @returns the copied address; null when it is empty or the clipboard is
 * unavailable or rejects the write.
 */
export async function copyEmail(
	source: Element | null,
	clipboard: ClipboardLike | undefined,
	waitFor: WaitLike = wait,
): Promise<string | null> {
	if (!source || !clipboard) return null;
	let email = source.textContent?.trim() ?? "";
	for (
		let attempt = 0;
		!email && attempt < COPY_EMAIL_MAX_ATTEMPTS;
		attempt++
	) {
		await waitFor(COPY_EMAIL_WAIT_MS);
		email = source.textContent?.trim() ?? "";
	}
	if (!email) return null;
	try {
		await clipboard.writeText(email);
		return email;
	} catch {
		return null;
	}
}

/**
 * Wires every `.copy-email` button under `root`. The button reads the
 * restored address from `.copy-email-value` on click and reports the result
 * through the toast: the `data-copied-message` template (with `{email}`
 * replaced by the copied address) on success, `data-error-message` on
 * failure.
 */
export function createCopyEmailHandlers(
	root: ParentNode,
	toast: ToastLike,
	clipboard: ClipboardLike | undefined = globalThis.navigator?.clipboard,
	waitFor: WaitLike = wait,
) {
	const buttons = Array.from(
		root.querySelectorAll<HTMLButtonElement>(".copy-email"),
	);

	async function onClick(event: Event) {
		const button = event.currentTarget as HTMLButtonElement;
		const email = await copyEmail(
			button.querySelector(".copy-email-value"),
			clipboard,
			waitFor,
		);
		const message = email
			? button.dataset.copiedMessage?.replaceAll("{email}", email)
			: button.dataset.errorMessage;
		toast.show(message ?? "");
	}

	function init() {
		for (const button of buttons) {
			button.addEventListener("click", onClick);
		}
	}

	function destroy() {
		for (const button of buttons) {
			button.removeEventListener("click", onClick);
		}
	}

	return { init, destroy };
}
