import { describe, expect, it } from "vitest";
import {
	CONTACT_EMAIL,
	GITHUB_URL,
	LINKEDIN_URLS,
	linkedInUrl,
	mailtoUrl,
} from "./utils";

describe("social urls", () => {
	it("returns the locale-specific LinkedIn URL", () => {
		expect(linkedInUrl("en")).toBe(
			"https://www.linkedin.com/in/daniel-cano-bernal/?locale=en-US",
		);
		expect(linkedInUrl("es")).toBe(
			"https://www.linkedin.com/in/daniel-cano-bernal/",
		);
		expect(LINKEDIN_URLS.en).toBe(linkedInUrl("en"));
	});

	it("builds a mailto URL from the address", () => {
		expect(mailtoUrl("daniel@example.com")).toBe("mailto:daniel@example.com");
		expect(mailtoUrl(CONTACT_EMAIL)).toBe("mailto:");
	});

	it("points at the public GitHub profile", () => {
		expect(GITHUB_URL).toBe("https://github.com/Danimexivasco/");
	});
});
