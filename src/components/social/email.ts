// Read at build time only. Deliberately not re-exported from the social
// barrel: keep this module out of client scripts so the address is never
// inlined into client bundles. astro-mail-obfuscation encrypts the rendered
// value in HTML, and the copy handler reads the restored text from the DOM.
export const CONTACT_EMAIL: string = (
	import.meta.env.PUBLIC_CONTACT_EMAIL ?? ""
).trim();
