/// <reference types="vitest/config" />
import { getViteConfig } from "astro/config";

export default getViteConfig({
	test: {
		environment: "happy-dom",
		setupFiles: "./src/vitest-setup.ts",
		globals: true,
		exclude: [
			"**/node_modules/**",
			"**/.git/**",
			"**/e2e/**",
			"**/*.e2e.{test,spec}.{ts,tsx}",
		],
	},
});
