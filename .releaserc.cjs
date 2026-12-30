module.exports = {
	branches: ["main"],
	plugins: [
		"@semantic-release/commit-analyzer",
		"@semantic-release/release-notes-generator",
		[
			"@semantic-release/npm",
			{
				npmPublish: false,
			},
		],
		[
			"@semantic-release/changelog",
			{
				changelogFile: "CHANGELOG.md",
			},
		],
		[
			"@semantic-release/git",
			{
				assets: ["CHANGELOG.md", "package.json"],
				// biome-ignore lint/suspicious/noTemplateCurlyInString: placeholder is a lodash template semantic-release evaluates at release time, not JS
				message: "chore(release): ${nextRelease.version} [skip ci]",
			},
		],
		"@semantic-release/github",
	],
};
