import type { Lang } from "@features/i18n";
import type { TrajectoryItem } from "./types";

/** Chronological order (oldest first); the current role must be last. */
export const TRAJECTORY_ITEMS: TrajectoryItem[] = [
	{
		id: "lawyou",
		startYear: "2019",
		endYear: "2020",
		role: {
			en: "Frontend Developer",
			es: "Desarrollador Frontend",
		},
		company: "Lawyou",
		summary: {
			en: "Built a Next.js and Firebase app that automated lawyer case assignments, doubling efficiency. Managed CRM and ERP integrations and web analytics.",
			es: "Desarrollé una app con Next.js y Firebase que automatizó la asignación de casos a abogados, duplicando la eficiencia. Gestioné integraciones de CRM y ERP y analítica web.",
		},
		tasks: [
			{
				en: "Proposed and led the development of a Next.js and Firebase app for automated lawyer case assignments (+100% efficiency).",
				es: "Propuse y lideré el desarrollo de una app con Next.js y Firebase para la asignación automática de casos a abogados (+100% de eficiencia).",
			},
			{
				en: "Managed CRM and ERP systems (HubSpot, Openbravo) to optimize business operations.",
				es: "Gestioné sistemas CRM y ERP (HubSpot, Openbravo) para optimizar las operaciones del negocio.",
			},
			{
				en: "Ran web analytics with Google Analytics and Funnelytics to guide data-driven decisions.",
				es: "Realicé analítica web con Google Analytics y Funnelytics para guiar decisiones basadas en datos.",
			},
		],
	},
	{
		id: "digital-cuisine",
		startYear: "2020",
		endYear: "2023",
		role: {
			en: "Frontend / Fullstack Developer",
			es: "Desarrollador Frontend / Fullstack",
		},
		company: "Digital Cuisine",
		summary: {
			en: "Delivered pixel-perfect, responsive apps for clients like the German Government and Vimcar. Led testing strategies, PWA development and performance work reaching 100/100 on Lighthouse.",
			es: "Entregué apps responsive y con precisión de píxel para clientes como el Gobierno alemán y Vimcar. Lideré estrategias de testing, desarrollo de PWA y trabajo de rendimiento con 100/100 en Lighthouse.",
		},
		tasks: [
			{
				en: "Turned Figma, Zeplin and Adobe XD designs into pixel-perfect, responsive web apps, working with backend teams on efficient APIs.",
				es: "Convertí diseños de Figma, Zeplin y Adobe XD en apps web responsive y con precisión de píxel, trabajando con el equipo de backend en APIs eficientes.",
			},
			{
				en: "Proposed and implemented a testing strategy across projects, reducing issues and improving developer productivity.",
				es: "Propuse e implementé una estrategia de testing para varios proyectos, reduciendo incidencias y mejorando la productividad del equipo.",
			},
			{
				en: "Led a Progressive Web App for a metallurgical company, improving workflow and operational speed.",
				es: "Lideré una Progressive Web App para una empresa metalúrgica, mejorando el flujo de trabajo y la velocidad operativa.",
			},
			{
				en: "Improved speed, usability and SEO, reaching 100/100 on Lighthouse audits.",
				es: "Mejoré la velocidad, la usabilidad y el SEO, alcanzando 100/100 en las auditorías de Lighthouse.",
			},
			{
				en: "Delivered projects for the German Government (Corona Warn App, open source), Vimcar, Bahlsen, iF Design and FriEnt.",
				es: "Entregué proyectos para el Gobierno alemán (Corona Warn App, código abierto), Vimcar, Bahlsen, iF Design y FriEnt.",
			},
			{
				en: "Primarily worked with React/Jamstack, also contributing as a full-stack developer on Node.js/Express projects, and gained experience maintaining React Native apps and building Webflow sites.",
				es: "Trabajé principalmente con React/Jamstack, contribuyendo también como desarrollador fullstack en proyectos con Node.js/Express, y mantuve apps de React Native y sitios Webflow.",
			},
			{
				en: "Mentored new hires, facilitated team collaboration and ran PR reviews; applied Scrum/Kanban and SOLID principles.",
				es: "Formé a nuevas incorporaciones, facilité la colaboración del equipo y gestioné revisiones de PR; apliqué Scrum/Kanban y principios SOLID.",
			},
		],
	},
	{
		id: "santander-indra",
		startYear: "2025",
		endYear: "2026",
		role: {
			en: "Frontend Developer",
			es: "Desarrollador Frontend",
		},
		company: "Santander Digital Services - Indra",
		summary: {
			en: "Led the migration from a monolith to microfrontends and microservices on an Nx shell. Built an internal SDK ecosystem (15+ SDKs) that cut development time by about 50%.",
			es: "Lideré la migración de un monolito a microfrontends y microservicios sobre un shell de Nx. Construí un ecosistema interno de SDKs (15+) que redujo el tiempo de desarrollo cerca de un 50%.",
		},
		tasks: [
			{
				en: "Led the frontend migration from monolith to microfrontends and microservices (Nx-based shell), improving team autonomy and scalability.",
				es: "Lideré la migración del frontend de monolito a microfrontends y microservicios (shell basado en Nx), mejorando la autonomía de los equipos y la escalabilidad.",
			},
			{
				en: "Evolved an event-driven architecture with an Event Bus service and global state with Zustand, decoupling features.",
				es: "Evolucioné una arquitectura orientada a eventos con un Event Bus y estado global con Zustand, desacoplando funcionalidades.",
			},
			{
				en: "Built an internal SDK ecosystem (15+ SDKs) standardizing API consumption across 10+ microfrontends and 8+ teams, cutting development time by ~50%.",
				es: "Construí un ecosistema interno de SDKs (15+) que estandariza el consumo de APIs en 10+ microfrontends y 8+ equipos, reduciendo el tiempo de desarrollo ~50%.",
			},
			{
				en: "Standardized the i18n strategy across repositories with cross-application language sync via events.",
				es: "Estandaricé la estrategia de i18n entre repositorios con sincronización de idioma entre aplicaciones mediante eventos.",
			},
			{
				en: "Built and maintained 7+ shared Nx libraries and reusable components.",
				es: "Construí y mantuve 7+ librerías compartidas de Nx y componentes reutilizables.",
			},
			{
				en: "Designed a cross-application dynamic breadcrumb system with route-param support.",
				es: "Diseñé un sistema de breadcrumbs dinámico entre aplicaciones con soporte para parámetros de ruta.",
			},
			{
				en: "Improved CI/CD reliability with GitHub Actions, raising deployment success to 95% by fixing flaky tests.",
				es: "Mejoré la fiabilidad del CI/CD con GitHub Actions, subiendo el éxito de despliegues al 95% al corregir tests inestables.",
			},
			{
				en: "Leveraged GitHub Copilot to accelerate refactoring, documentation, test generation and PR creation.",
				es: "Usé GitHub Copilot para acelerar la refactorización, la documentación, la generación de tests y la creación de PRs.",
			},
			{
				en: "Delivered internal tech talks to drive adoption of new architectural patterns (Event Bus, Zustand, i18n and breadcrumb cross-application communication).",
				es: "Impartí charlas técnicas internas para impulsar la adopción de nuevos patrones arquitectónicos (Event Bus, Zustand, comunicación cross-application de i18n y breadcrumbs).",
			},
			{
				en: "Actively contributed to code reviews, mentoring and technical support, improving team productivity and code quality.",
				es: "Contribuí activamente en code reviews, mentoring y soporte técnico, mejorando la productividad del equipo y la calidad del código.",
			},
		],
	},
	{
		id: "dgpe-altia",
		startYear: "2026",
		endYear: null,
		role: {
			en: "Frontend / Fullstack Developer",
			es: "Desarrollador Frontend / Fullstack",
		},
		company: "DGPE (Dirección General del Patrimonio del Estado) - Altia",
		summary: {
			en: "Developing a desktop app for the Spanish Ministry of Finance around PLACSP tender workflows, with DGPE and Oracle. Designed the SQLite schema and hardened the E2E and CI pipeline.",
			es: "Desarrollo una app de escritorio para el Ministerio de Hacienda español en torno a los flujos de licitación de PLACSP, junto a DGPE y Oracle. Diseñé el esquema SQLite y reforcé el pipeline E2E y de CI.",
		},
		tasks: [
			{
				en: "Developed a desktop app for the Spanish Public Administration (Ministry of Finance) for tender workflows within PLACSP.",
				es: "Desarrollé una app de escritorio para la Administración Pública española (Ministerio de Hacienda) para los flujos de licitación de PLACSP.",
			},
			{
				en: "Designed and implemented the SQLite schema (DDL) and queries (DML) for business entities.",
				es: "Diseñé e implementé el esquema SQLite (DDL) y las consultas (DML) de las entidades de negocio.",
			},
			{
				en: "Refactored shared utilities and standardized coding conventions for maintainability and scalability.",
				es: "Refactoricé utilidades compartidas y estandaricé las convenciones de código para mejorar la mantenibilidad y la escalabilidad.",
			},
			{
				en: "Investigated and fixed E2E test failures, making the CI pipeline more reliable.",
				es: "Investigué y corregí fallos de tests E2E, haciendo el pipeline de CI más fiable.",
			},
		],
	},
];

/** Four-digit year range, e.g. "2019 — 2020". The current role shows `present`. */
export function formatPeriod(
	item: Pick<TrajectoryItem, "startYear" | "endYear">,
	presentLabel: string,
): string {
	const end = item.endYear ?? presentLabel;
	return `${item.startYear} — ${end}`;
}

/** Localized text lookup with an English fallback. */
export function localize(text: Record<Lang, string>, lang: Lang): string {
	return text[lang] || text.en;
}
