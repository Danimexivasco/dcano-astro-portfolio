# Astro Portfolio (2026)
[![CI](https://github.com/Danimexivasco/dcano-astro-portfolio/actions/workflows/ci.yaml/badge.svg)](https://github.com/Danimexivasco/dcano-astro-portfolio/actions/workflows/ci.yaml) [![Release](https://github.com/Danimexivasco/dcano-astro-portfolio/actions/workflows/release.yaml/badge.svg)](https://github.com/Danimexivasco/dcano-astro-portfolio/actions/workflows/release.yaml) [![Semantic Release](https://img.shields.io/badge/Semantic_Release-494949?logo=semantic-release&logoColor=white)](https://semantic-release.gitbook.io) [![Commitlint](https://img.shields.io/badge/Commits-Conventional-fe5196)](https://www.conventionalcommits.org) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)



Personal portfolio website built with **Astro**, focused on performance, maintainability, and modern developer tooling.

This project also serves as a sandbox to experiment with some automation stuff, such as semantic release and also to give it a try to Biome.

---

## 🛠 Tech Stack & Features

- **Astro** – Performance-first static site framework
- **Tailwind CSS** – Utility-first styling
- **Internationalization (i18n)** – Fully localized and ready for multiple languages
- **Semantic Release** – Automated releases using semantic versioning based on commit history
- **Git Hooks & Commit Standards**
  - **Husky** – Git hooks
  - **lint-staged** – Lint only staged files
  - **Commitlint** – Enforce conventional commits
- **Biome** – Unified formatter and linter (used here to evaluate it in a real-world project)
- **PR Title Linting** – Automated validation of pull request titles and descriptions
- **pnpm Security Hardening**
  - `minimumReleaseAge` set to **2 days** to mitigate supply-chain attacks
- **Issue Automation** – GitHub issues can be auto-created with labels and assignees based on keywords

---

## 🚀 Getting Started

#### Prerequisites
- **Node.js** 26 (>=26 <27)
- **pnpm**

#### Installation

```sh
pnpm install
```

#### Development

```sh
pnpm dev
```

#### Open in your browser
http://localhost:4321
