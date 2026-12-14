import { buildSiteSchema } from "./schema";

describe("buildSiteSchema", () => {
	it("returns a Person and WebSite graph for the site", () => {
		const schema = buildSiteSchema({ lang: "en", site: "https://dcano.dev" });

		expect(schema["@context"]).toBe("https://schema.org");
		expect(schema["@graph"]).toHaveLength(2);

		const [person, website] = schema["@graph"];
		expect(person["@type"]).toBe("Person");
		expect(person.name).toBe("Daniel Cano");
		expect(person.jobTitle).toBe("Senior Software Engineer");
		expect(person.sameAs).toContain("https://github.com/Danimexivasco/");
		expect(person.sameAs).toContain(
			"https://www.linkedin.com/in/daniel-cano-bernal/?locale=en-US",
		);

		expect(website["@type"]).toBe("WebSite");
		expect(website.url).toBe("https://dcano.dev");
		expect(website.publisher["@id"]).toBe("https://dcano.dev/#person");
	});

	it("adapts LinkedIn profile and site language to the page locale", () => {
		const schema = buildSiteSchema({ lang: "es", site: "https://dcano.dev" });
		const [person, website] = schema["@graph"];

		expect(person.sameAs).toContain(
			"https://www.linkedin.com/in/daniel-cano-bernal/",
		);
		expect(website.inLanguage).toBe("es");
	});
});
