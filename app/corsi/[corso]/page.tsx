import { Intro, Site, Trail } from "@/app/_components/site";
import {
	type CourseRoute,
	findCourse,
	coursePath,
	programPath,
	admissionPath,
} from "@/lib/courses";
import { language, labels, tr, pageMeta, nav, url } from "@/lib/site";

export async function generateMetadata({ params }: CourseRoute) {
	const c = findCourse((await params).corso);
	return pageMeta(coursePath(c), c.title, c.description);
}

export default async function CoursePage({ params }: CourseRoute) {
	const lang = await language(),
		c = findCourse((await params).corso),
		n = c.modules.length;
	const pending = tr("Da confermare", "To be confirmed", "Por confirmar");
	const facts = [
		[
			tr("Frequenza", "Format", "Modalidad"),
			tr("In aula e online", "In person and online", "Presencial y en línea"),
		],
		[tr("Lingua", "Language", "Idioma"), tr("Inglese", "English", "Inglés")],
		[tr("Quota", "Fee", "Importe"), pending],
		[tr("Scadenza", "Deadline", "Plazo"), pending],
	];
	return (
		<Site path={coursePath(c)} lang={lang}>
			<Trail
				lang={lang}
				items={[[nav["/corsi"][lang], "/#corsi"], [c.short[lang]]]}
			/>
			<Intro
				title={c.title[lang]}
				tag={`${labels.course[lang]} / ${c.short[lang]}`}
				tone={`course ${c.slug}`}
			>
				<div className="actions">
					<strong>
						{labels.duration[lang]} · 20 CFU · {n} {labels.modules[lang]}
					</strong>
					<a className="btn primary" href={url(admissionPath(c), lang)}>
						{labels.openCall[lang]}
					</a>
				</div>
			</Intro>
			<div className="wrap content stack">
				<div className="cards">
					<section className="stack">
						<h2>{labels.program[lang]}</h2>
						<p>
							{c.description[lang]} {labels.provisional[lang]}
						</p>
						<a className="btn" href={url(programPath(c), lang)}>
							{
								tr(
									`Vedi tutti ${n === 11 ? "gli" : "i"} ${n} moduli`,
									`View all ${n} modules`,
									`Ver los ${n} módulos`,
								)[lang]
							}
						</a>
					</section>
					<section className="stack">
						<h2>
							{
								tr(
									"Requisiti di accesso",
									"Entry requirements",
									"Requisitos de acceso",
								)[lang]
							}
						</h2>
						<p>
							{
								tr(
									"Verifica i titoli di studio ammessi e le condizioni per chi ha conseguito il titolo all’estero nelle indicazioni di Ateneo.",
									"Check the university information for eligible qualifications and the conditions for degrees obtained abroad.",
									"Consulta las indicaciones de la Universidad sobre las titulaciones admitidas y los títulos obtenidos en el extranjero.",
								)[lang]
							}
						</p>
						<a className="btn" href={c.sheet}>
							{labels.sheet[lang]}
						</a>
					</section>
				</div>
				<dl className={`facts ${c.slug}`}>
					{facts.map(([name, value]) => (
						<div key={name.it}>
							<dt>{name[lang]}</dt>
							<dd>{value[lang]}</dd>
						</div>
					))}
				</dl>
				<div className="actions">
					<a className="text-link" href={url("/chi-siamo", lang)}>
						{labels.team[lang]}
					</a>
					<a className="text-link" href={url("/contatti", lang)}>
						{nav["/contatti"][lang]}
					</a>
				</div>
			</div>
		</Site>
	);
}
