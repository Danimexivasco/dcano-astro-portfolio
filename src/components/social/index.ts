export { default as SocialLinks } from "./SocialLinks.astro";
export type { SocialLink, SocialLinksProps } from "./types";
export type { ClipboardLike, ToastLike, WaitLike } from "./utils";
export {
	COPY_EMAIL_MAX_ATTEMPTS,
	COPY_EMAIL_WAIT_MS,
	copyEmail,
	createCopyEmailHandlers,
	GITHUB_URL,
	LINKEDIN_URLS,
	linkedInUrl,
} from "./utils";
