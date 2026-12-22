import { accountInitials } from "@/lib/access";
import Image from "next/image";
import type { ReactNode } from "react";
import portrait from "@/public/madre-bambino.png";
import nursing from "@/public/visita-pediatrica.png";
import medicine from "@/public/visita-medici.png";
import logo from "@/public/tor-vergata.png";
import { languages } from "@/lib/access-copy";
import { courses, coursePath } from "@/lib/courses";
import { labels, nav, tr, university, url, type Language } from "@/lib/site";
import { Menu } from "./menu";

const locales = ["it", "en", "es"] as const;
const pages = [
	"/ammissioni",
	"/news",
	"/chi-siamo",
	"/ammissioni/faq",
	"/contatti",
] as const;
type SiteProps = {
	lang: Language;
	path: string;
	children: ReactNode;
	query?: Record<string, string>;
};

export async function Site({ lang, path, children, query = {} }: SiteProps) {
	const t = languages[lang];
	const initials = await accountInitials().catch(() => null);
	const start = path === "/" && !initials;
	const login = path === "/login";
	const account = login || path.startsWith("/area") || path === "/anteprima-m5";
	const current =
		pages.find((page) => path === page) ??
		pages.find((page) => path.startsWith(page + "/"));
	const course = path.startsWith("/corsi");
	const currentName = course
		? nav["/corsi"][lang]
		: current
			? nav[current][lang]
			: account
				? t.area
				: path === "/informazioni"
					? labels.info[lang]
					: nav["/"][lang];
	const home = url("/", lang);
	const links = pages.map((page) => (
		<a
			key={page}
			href={url(page, lang)}
			aria-current={page === current ? "page" : undefined}
		>
			{nav[page][lang]}
		</a>
	));
	const homeLink = (
		<a href={home} aria-current={path === "/" ? "page" : undefined}>
			{nav["/"][lang]}
		</a>
	);
	return (
		<div className="site" lang={lang}>
			<a className="skip" href="#content">
				{tr("Vai al contenuto", "Skip to content", "Ir al contenido")[lang]}
			</a>
			<header className={start ? "header start-header" : "header"}>
				<div className="wrap masthead">
					<a className="logo" href={start ? university.site : home}>
						<Image
							src={logo}
							unoptimized
							loading="eager"
							alt="Tor Vergata · Università degli Studi di Roma"
						/>
					</a>
					<nav className="languages" aria-label={t.language}>
						{locales.map((code) => (
							<a
								key={code}
								lang={code}
								hrefLang={code}
								title={{ it: "Italiano", en: "English", es: "Español" }[code]}
								aria-current={lang === code ? "true" : undefined}
								href={`${path}?${new URLSearchParams({ ...query, lang: code })}`}
							>
								{code.toUpperCase()}
							</a>
						))}
					</nav>
					{path === "/" ? (
						<span className="academic-year">
							{tr("Anno accademico", "Academic year", "Año académico")[lang]}{" "}
							2026–2027
						</span>
					) : (
						<a className="brand" href={home}>
							<span className="brand-symbol" aria-hidden="true" />
							<span>
								<strong>CDP</strong>Salute pediatrica globale
							</span>
						</a>
					)}
					<nav
						className="navigation"
						aria-label={tr("Principale", "Main", "Principal")[lang]}
					>
						{!start && homeLink}
						<Menu
							active={course}
							close={tr("Chiudi", "Close", "Cerrar")[lang]}
							trigger={
								<>
									<a className="wide" href={url("/corsi", lang)}>
										{nav["/corsi"][lang]}
									</a>
									<span className="narrow">
										{tr("Menu", "Menu", "Menú")[lang]}
									</span>
								</>
							}
						>
							{!start && <div className="narrow">{homeLink}</div>}
							<a className="text-link course-index" href={url("/corsi", lang)}>
								{
									tr("Scegli il corso", "Choose a course", "Elige un curso")[
										lang
									]
								}
							</a>
							{courses.map((c) => (
								<a className="btn" key={c.slug} href={url(coursePath(c), lang)}>
									{c.name[lang]}
								</a>
							))}
							<div className={start ? "start-links" : "narrow"}>{links}</div>
						</Menu>
						{!start && (
							<>
								{links}
								<span className="narrow current">{currentName}</span>
							</>
						)}
					</nav>
					{initials ? (
						<a
							className="btn access profile-link"
							href={url("/area", lang)}
							title={t.area}
							aria-label={t.area + " · " + initials}
						>
							<svg
								width="20"
								height="20"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								aria-hidden="true"
							>
								<circle cx="12" cy="7" r="4" />
								<path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2" />
							</svg>
							{initials}
						</a>
					) : (
						!login &&
						!start && (
							<a className="btn access" href={url("/login", lang)}>
								{t.login}
							</a>
						)
					)}
				</div>
			</header>
			<main
				id="content"
				className={path === "/" ? undefined : "watermark"}
				tabIndex={-1}
			>
				{children}
			</main>
			<footer>
				<div className="wrap">
					<a href={university.site}>Tor Vergata</a>
					<a href={url("/chi-siamo", lang)}>{nav["/chi-siamo"][lang]}</a>
					<a href={url("/contatti", lang)}>{nav["/contatti"][lang]}</a>
					<a href={url("/ammissioni/faq", lang)}>{labels.faq[lang]}</a>
					<a href={url("/informazioni#privacy", lang)}>
						{tr("Privacy", "Privacy", "Privacidad")[lang]}
					</a>
					<a href={url("/informazioni#cookie", lang)}>
						{tr("Cookie", "Cookies", "Cookies")[lang]}
					</a>
					<a href={url("/informazioni#accessibilita", lang)}>
						{tr("Accessibilità", "Accessibility", "Accesibilidad")[lang]}
					</a>
				</div>
			</footer>
		</div>
	);
}

export function SiteTitle({ lang }: { lang: Language }) {
	return (
		<h1>
			{lang === "it" ? (
				<>
					Salute pediatrica <span>globale</span>
				</>
			) : lang === "es" ? (
				<>
					Salud pediátrica <span>global</span>
				</>
			) : (
				<>
					<span>Global</span> pediatric health
				</>
			)}
		</h1>
	);
}

export function Feature({
	children,
	course,
}: {
	children: ReactNode;
	course?: string;
}) {
	return (
		<div className={course ? "feature wrap course" : "feature wrap hero"}>
			<div className="stack">{children}</div>
			<div className="feature-photo">
				<Image
					src={
						course === "medici"
							? medicine
							: course === "infermieri"
								? nursing
								: portrait
					}
					alt=""
					preload
					sizes="(max-width: 800px) 94vw, (max-width: 1280px) 44vw, 560px"
				/>
			</div>
		</div>
	);
}

export function Intro({
	title,
	children,
	tag,
	tone = "",
}: {
	title: string;
	children?: ReactNode;
	tag?: string;
	tone?: string;
}) {
	return (
		<div className={`intro ${tone}`}>
			<div className="wrap stack">
				<p className="eyebrow">
					{tag ?? (
						<>
							Tor Vergata <span aria-hidden="true">/</span> Salute pediatrica
							globale
						</>
					)}
				</p>
				<h1>{title}</h1>
				{children}
			</div>
		</div>
	);
}
export function Trail({
	lang,
	items,
}: {
	lang: Language;
	items: [string, string?][];
}) {
	return (
		<nav
			className="crumbs"
			aria-label={tr("Percorso", "Breadcrumbs", "Ruta")[lang]}
		>
			<div className="wrap">
				<a href={url("/", lang)}>{nav["/"][lang]}</a>
				{items.map(([name, href]) => (
					<span key={name}>
						<span aria-hidden="true">/</span>
						{href ? <a href={url(href, lang)}>{name}</a> : name}
					</span>
				))}
			</div>
		</nav>
	);
}
export function NextStep({
	title,
	children,
	actions,
}: {
	title: string;
	children: ReactNode;
	actions: ReactNode;
}) {
	return (
		<section className="more">
			<div className="wrap">
				<div>
					<h2>{title}</h2>
					<p>{children}</p>
				</div>
				<div className="actions">{actions}</div>
			</div>
		</section>
	);
}
