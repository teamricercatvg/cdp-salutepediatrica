import { cookies } from "next/headers";
import Image from "next/image";
import type { ReactNode } from "react";
import logo from "@/public/tor-vergata.png";
import { languages } from "@/lib/access-copy";
import { courses, coursePath } from "@/lib/courses";
import { labels, nav, tr, university, url, type Language } from "@/lib/site";
import { Menu } from "./menu";

const locales = ["it", "en", "es"] as const;
const pages = ["/ammissioni", "/chi-siamo", "/contatti"] as const;
type SiteProps = {
	lang: Language;
	path: string;
	children: ReactNode;
	query?: Record<string, string>;
	accountAction?: ReactNode;
};

export async function Site({
	lang,
	path,
	children,
	query = {},
	accountAction,
}: SiteProps) {
	const t = languages[lang];
	const login = path === "/login";
	const hasSession = (await cookies()).has("cdp_session");
	const current = pages.find((page) => path.startsWith(page));
	const course = path.startsWith("/corsi");
	const currentName = course
		? nav["/corsi"][lang]
		: current
			? nav[current][lang]
			: login || accountAction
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
			<header className="header">
				<div className="wrap masthead">
					<a className="logo" href={home}>
						<Image
							src={logo}
							unoptimized
							loading="eager"
							alt="Tor Vergata · Università degli Studi di Roma"
						/>
					</a>
					<nav
						className="navigation"
						aria-label={tr("Principale", "Main", "Principal")[lang]}
					>
						{homeLink}
						<Menu
							active={course}
							close={tr("Chiudi", "Close", "Cerrar")[lang]}
							trigger={
								<>
									<span className="wide">{nav["/corsi"][lang]}</span>
									<span className="narrow">
										{tr("Menu", "Menu", "Menú")[lang]}
									</span>
								</>
							}
						>
							<div className="narrow">{homeLink}</div>
							<strong>
								{
									tr("Scegli il corso", "Choose a course", "Elige un curso")[
										lang
									]
								}
							</strong>
							{courses.map((c) => (
								<a className="btn" key={c.slug} href={url(coursePath(c), lang)}>
									{c.name[lang]}
								</a>
							))}
							<div className="narrow">{links}</div>
						</Menu>
						{links}
						<span className="narrow current">{currentName}</span>
					</nav>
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
					{accountAction ??
						(!login && (
							<a
								className="btn access"
								href={url(hasSession ? "/area" : "/login", lang)}
							>
								{hasSession ? t.area : t.login}
							</a>
						))}
				</div>
			</header>
			<main id="content" tabIndex={-1}>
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
				{tag && <p className="eyebrow">{tag}</p>}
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
