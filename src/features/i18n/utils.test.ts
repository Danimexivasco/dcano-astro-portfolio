import { routes } from "@features/navigation";
import { DEFAULT_LOCALE } from "./constants";
import { ui } from "./ui";
import {
	createLanguagePickerHandlers,
	getLangFromUrl,
	getRouteFromUrl,
	useTranslatedPath,
	useTranslations,
} from "./utils";

describe("getLangFromUrl", () => {
	it("returns language from URL when valid", () => {
		const url = new URL("https://dcano.dev/en/about");
		expect(getLangFromUrl(url)).toBe("en");
	});

	it("falls back to DEFAULT_LOCALE when language is invalid", () => {
		const url = new URL("https://dcano.dev/xx/about");
		expect(getLangFromUrl(url)).toBe(DEFAULT_LOCALE);
	});
});

describe("useTranslations", () => {
	it("returns translated string for given key", () => {
		const t = useTranslations({ lang: DEFAULT_LOCALE });
		const key = Object.keys(
			ui[DEFAULT_LOCALE],
		)[0] as keyof (typeof ui)[typeof DEFAULT_LOCALE];

		expect(t(key)).toBeDefined();
	});

	it("falls back to default language if key is missing", () => {
		const t = useTranslations({ lang: DEFAULT_LOCALE });
		// @ts-expect-error Not existing key
		expect(t("nonExistingKey")).toBeUndefined();
	});
});

describe("getRouteFromUrl", () => {
	it("returns route for default language", () => {
		const key = Object.keys(
			routes[DEFAULT_LOCALE],
		)[0] as keyof (typeof routes)[typeof DEFAULT_LOCALE];
		const path = routes[DEFAULT_LOCALE][key];

		const url = new URL(`https://dcano.dev/${DEFAULT_LOCALE}/${path}`);
		expect(getRouteFromUrl(url)).toBe(path);
	});

	it("returns root for base URL", () => {
		const url = new URL("https://dcano.dev/");
		expect(getRouteFromUrl(url)).toBe("/");
	});

	it("returns root for language base URL", () => {
		const url = new URL("https://dcano.dev/es");
		expect(getRouteFromUrl(url)).toBe("/");
	});

	it("returns root for unknown default route", () => {
		const url = new URL(`https://dcano.dev/${DEFAULT_LOCALE}/unknown`);
		expect(getRouteFromUrl(url)).toBe("/");
	});

	it("keeps dynamic segments on default language detail pages", () => {
		const url = new URL("https://dcano.dev/projects/lawyou");
		expect(getRouteFromUrl(url)).toBe("projects/lawyou");
	});

	it("keeps dynamic segments on localized detail pages", () => {
		const url = new URL("https://dcano.dev/es/proyectos/lawyou");
		expect(getRouteFromUrl(url)).toBe("projects/lawyou");
	});

	it("keeps default language behavior when SHOW_DEFAULT_LANGUAGE is false", () => {
		const translate = useTranslatedPath({ lang: DEFAULT_LOCALE });
		const result = translate("/home");

		expect(result).toContain("/home");
	});

	it("translates root path for non-default language", () => {
		const translate = useTranslatedPath({ lang: "es" });
		const result = translate("/");

		expect(result).toBe("/es/");
	});

	it("translates the about route", () => {
		const translate = useTranslatedPath({ lang: DEFAULT_LOCALE });

		expect(translate("/about", "es")).toBe("/es/sobre-mi");
		expect(translate("/about")).toBe("/about");
	});

	it("normalizes slash-less route keys to absolute paths", () => {
		const translate = useTranslatedPath({ lang: DEFAULT_LOCALE });

		expect(translate("about")).toBe("/about");
		expect(translate("projects/lawyou")).toBe("/projects/lawyou");
		expect(translate("about", "es")).toBe("/es/sobre-mi");
	});

	it("translates the route segment but keeps the slug", () => {
		const translate = useTranslatedPath({ lang: DEFAULT_LOCALE });

		expect(translate("/projects/lawyou", "es")).toBe("/es/proyectos/lawyou");
	});

	it("round-trips a localized detail page back to the default locale", () => {
		const translate = useTranslatedPath({ lang: "es" });

		expect(translate("/projects/lawyou", DEFAULT_LOCALE)).toBe(
			"/projects/lawyou",
		);
	});
});

describe("createLanguagePickerHandlers", () => {
	let mockPicker: HTMLDivElement;
	let mockButton: HTMLButtonElement;
	let mockList: HTMLUListElement;
	let mockLink: HTMLAnchorElement;

	beforeEach(() => {
		mockLink = document.createElement("a");
		mockLink.setAttribute("data-is-selected", "false");

		mockButton = document.createElement("button");
		mockButton.setAttribute("aria-expanded", "false");

		mockList = document.createElement("ul");
		mockList.classList.add("hidden");
		mockList.appendChild(mockLink);

		mockPicker = document.createElement("div");
		mockPicker.id = "test-picker";
		mockPicker.appendChild(mockButton);
		mockPicker.appendChild(mockList);

		document.body.appendChild(mockPicker);
	});

	afterEach(() => {
		document.body.removeChild(mockPicker);
	});

	describe("togglePicker", () => {
		it("toggles aria-expanded attribute", () => {
			const { togglePicker } = createLanguagePickerHandlers("test-picker");

			togglePicker();
			expect(mockButton.getAttribute("aria-expanded")).toBe("true");

			togglePicker();
			expect(mockButton.getAttribute("aria-expanded")).toBe("false");
		});

		it("toggles hidden class on list", () => {
			const { togglePicker } = createLanguagePickerHandlers("test-picker");

			togglePicker();
			expect(mockList.classList.contains("hidden")).toBe(false);

			togglePicker();
			expect(mockList.classList.contains("hidden")).toBe(true);
		});
	});

	describe("closePicker", () => {
		it("sets aria-expanded to false", () => {
			mockButton.setAttribute("aria-expanded", "true");
			const { closePicker } = createLanguagePickerHandlers("test-picker");

			closePicker();
			expect(mockButton.getAttribute("aria-expanded")).toBe("false");
		});

		it("adds hidden class to list", () => {
			mockList.classList.remove("hidden");
			const { closePicker } = createLanguagePickerHandlers("test-picker");

			closePicker();
			expect(mockList.classList.contains("hidden")).toBe(true);
		});
	});

	describe("handleOutsideClick", () => {
		it("closes picker when clicking outside", () => {
			mockButton.setAttribute("aria-expanded", "true");
			mockList.classList.remove("hidden");
			const { handleOutsideClick } =
				createLanguagePickerHandlers("test-picker");

			const outsideElement = document.createElement("div");
			document.body.appendChild(outsideElement);

			handleOutsideClick(
				new MouseEvent("click", { relatedTarget: outsideElement }),
			);

			expect(mockButton.getAttribute("aria-expanded")).toBe("false");
			expect(mockList.classList.contains("hidden")).toBe(true);

			document.body.removeChild(outsideElement);
		});

		it("does not close picker when clicking inside", () => {
			const { handleOutsideClick } =
				createLanguagePickerHandlers("test-picker");

			handleOutsideClick(
				new MouseEvent("click", { relatedTarget: mockPicker }),
			);

			expect(mockButton.getAttribute("aria-expanded")).toBe("false");
			expect(mockList.classList.contains("hidden")).toBe(true);
		});
	});

	describe("handleLinkClick", () => {
		it("closes picker when clicking selected language", () => {
			mockLink.setAttribute("data-is-selected", "true");
			mockButton.setAttribute("aria-expanded", "true");
			mockList.classList.remove("hidden");
			const { handleLinkClick } = createLanguagePickerHandlers("test-picker");

			handleLinkClick(mockLink);

			expect(mockButton.getAttribute("aria-expanded")).toBe("false");
			expect(mockList.classList.contains("hidden")).toBe(true);
		});

		it("does not close picker when clicking non-selected language", () => {
			mockLink.setAttribute("data-is-selected", "false");
			mockButton.setAttribute("aria-expanded", "true");
			mockList.classList.remove("hidden");
			const { handleLinkClick } = createLanguagePickerHandlers("test-picker");

			handleLinkClick(mockLink);

			expect(mockButton.getAttribute("aria-expanded")).toBe("true");
			expect(mockList.classList.contains("hidden")).toBe(false);
		});
	});

	describe("init", () => {
		it("sets up click event listener on button", () => {
			const { init } = createLanguagePickerHandlers("test-picker");
			init();

			mockButton.click();

			expect(mockButton.getAttribute("aria-expanded")).toBe("true");
			expect(mockList.classList.contains("hidden")).toBe(false);
		});

		it("stops propagation on button click", () => {
			const { init } = createLanguagePickerHandlers("test-picker");
			init();

			const event = new MouseEvent("click", { bubbles: true });
			const stopPropagationSpy = vi.spyOn(event, "stopPropagation");

			mockButton.dispatchEvent(event);

			expect(stopPropagationSpy).toHaveBeenCalled();
		});
	});
});
