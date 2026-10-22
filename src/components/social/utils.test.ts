import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	COPY_EMAIL_MAX_ATTEMPTS,
	COPY_EMAIL_WAIT_MS,
	copyEmail,
	createCopyEmailHandlers,
	GITHUB_URL,
	LINKEDIN_URLS,
	linkedInUrl,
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

	it("points at the public GitHub profile", () => {
		expect(GITHUB_URL).toBe("https://github.com/Danimexivasco/");
	});
});

const noWait = () => Promise.resolve();

describe("copyEmail", () => {
	function sourceWith(text: string) {
		const el = document.createElement("span");
		el.textContent = text;
		return el;
	}

	it("writes the trimmed address and returns it", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		const result = await copyEmail(sourceWith(" daniel@example.com "), {
			writeText,
		});

		expect(result).toBe("daniel@example.com");
		expect(writeText).toHaveBeenCalledWith("daniel@example.com");
	});

	it("returns null when the address is empty", async () => {
		const writeText = vi.fn();
		expect(await copyEmail(sourceWith("  "), { writeText }, noWait)).toBe(null);
		expect(await copyEmail(null, { writeText }, noWait)).toBe(null);
		expect(writeText).not.toHaveBeenCalled();
	});

	it("returns null when the clipboard is unavailable", async () => {
		expect(await copyEmail(sourceWith("a@b.co"), undefined, noWait)).toBe(null);
	});

	it("returns null when the clipboard rejects", async () => {
		const writeText = vi.fn().mockRejectedValue(new Error("denied"));
		expect(await copyEmail(sourceWith("a@b.co"), { writeText })).toBe(null);
	});

	it("retries while the obfuscated address is still hidden", async () => {
		const el = sourceWith("");
		const writeText = vi.fn().mockResolvedValue(undefined);
		const waits: number[] = [];
		const wait = async (ms: number) => {
			waits.push(ms);
			if (waits.length === 3) el.textContent = "daniel@example.com";
		};

		expect(await copyEmail(el, { writeText }, wait)).toBe("daniel@example.com");
		expect(writeText).toHaveBeenCalledWith("daniel@example.com");
		expect(waits).toEqual([
			COPY_EMAIL_WAIT_MS,
			COPY_EMAIL_WAIT_MS,
			COPY_EMAIL_WAIT_MS,
		]);
	});

	it("gives up after the maximum number of attempts", async () => {
		const el = sourceWith("");
		const writeText = vi.fn();
		const waits: number[] = [];
		const wait = async (ms: number) => {
			waits.push(ms);
		};

		expect(await copyEmail(el, { writeText }, wait)).toBe(null);
		expect(waits).toHaveLength(COPY_EMAIL_MAX_ATTEMPTS);
		expect(writeText).not.toHaveBeenCalled();
	});
});

describe("createCopyEmailHandlers", () => {
	let root: HTMLDivElement;
	let button: HTMLButtonElement;
	let value: HTMLSpanElement;

	beforeEach(() => {
		root = document.createElement("div");
		button = document.createElement("button");
		button.className = "copy-email";
		button.dataset.copiedMessage = "{email} copied to clipboard";
		button.dataset.errorMessage = "Failed";
		value = document.createElement("span");
		value.className = "copy-email-value";
		button.appendChild(value);
		root.appendChild(button);
		document.body.appendChild(root);
	});

	afterEach(() => {
		document.body.removeChild(root);
	});

	it("copies the address and shows it in the success message", async () => {
		value.textContent = "daniel@example.com";
		const writeText = vi.fn().mockResolvedValue(undefined);
		const show = vi.fn();
		const { init } = createCopyEmailHandlers(root, { show }, { writeText });
		init();

		button.click();
		await vi.waitFor(() => expect(show).toHaveBeenCalled(), { interval: 1 });

		expect(writeText).toHaveBeenCalledWith("daniel@example.com");
		expect(show).toHaveBeenCalledWith("daniel@example.com copied to clipboard");
	});

	it("shows the error message when the address is empty", async () => {
		const writeText = vi.fn();
		const show = vi.fn();
		const { init } = createCopyEmailHandlers(
			root,
			{ show },
			{ writeText },
			noWait,
		);
		init();

		button.click();
		await vi.waitFor(() => expect(show).toHaveBeenCalled(), { interval: 1 });

		expect(writeText).not.toHaveBeenCalled();
		expect(show).toHaveBeenCalledWith("Failed");
	});

	it("stops handling clicks after destroy", async () => {
		value.textContent = "daniel@example.com";
		const writeText = vi.fn().mockResolvedValue(undefined);
		const show = vi.fn();
		const handlers = createCopyEmailHandlers(root, { show }, { writeText });
		handlers.init();
		handlers.destroy();

		button.click();
		await Promise.resolve();

		expect(show).not.toHaveBeenCalled();
	});
});
