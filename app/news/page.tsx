import { Intro, Site } from "@/app/_components/site";
import { language, nav, pageMeta, tr, url } from "@/lib/site";
const path = "/news";
const lead = tr(
	"Avvisi sui corsi per medici e infermieri.",
	"Updates on courses for doctors and nurses.",
	"Avisos sobre los cursos para médicos y personal de enfermería.",
);
const news = [
	{
		date: "2026-12-17",
		title: tr(
			"Online i programmi dei due corsi",
			"Course programmes now online",
			"Ya están disponibles los programas de ambos cursos",
		),
		body: tr(
			"Consulta i programmi indicativi per il 2026/2027. Nella scheda di ciascun corso trovi gli insegnamenti e i crediti previsti per ogni modulo.",
			"Explore the provisional programmes for 2026/2027. Each course page lists the modules and their credits.",
			"Consulta los programas provisionales de 2026/2027. La ficha de cada curso incluye las asignaturas y los créditos de cada módulo.",
		),
		href: "/corsi",
		link: tr("Vedi i corsi", "View courses", "Ver cursos"),
	},
];
export function generateMetadata() {
	return pageMeta(path, nav[path], lead);
}
export default async function News() {
	const lang = await language();
	const format = new Intl.DateTimeFormat(lang, {
		dateStyle: "long",
		timeZone: "UTC",
	});
	return (
		<Site path={path} lang={lang}>
			<Intro title={nav[path][lang]}>
				<p className="lead">{lead[lang]}</p>
			</Intro>
			<div className="wrap news-list">
				{news.map((item) => (
					<article key={item.date + item.href}>
						<time dateTime={item.date}>
							{format.format(new Date(item.date))}
						</time>
						<div className="stack">
							<h2>{item.title[lang]}</h2>
							<p>{item.body[lang]}</p>
							<a className="text-link" href={url(item.href, lang)}>
								{item.link[lang]}{" "}
								<span className="arrow" aria-hidden="true">
									→
								</span>
							</a>
						</div>
					</article>
				))}
			</div>
		</Site>
	);
}
