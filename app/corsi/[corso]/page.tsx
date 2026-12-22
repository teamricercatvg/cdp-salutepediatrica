import { Feature, Site, Trail } from "@/app/_components/site";
import {
	type CourseRoute,
	findCourse,
	coursePath,
	programPath,
	admissionPath,
} from "@/lib/courses";
import { language, labels, tr, pageMeta, nav, url, training } from "@/lib/site";
import { UniversityDocuments } from "../university-documents";
import { CourseFacts } from "../course-facts";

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
		[tr("Quota", "Fee", "Importe"), pending],
		[tr("Scadenza", "Deadline", "Plazo"), pending],
	];
	return (
		<Site path={coursePath(c)} lang={lang}>
			<Trail
				lang={lang}
				items={[[nav["/corsi"][lang], "/corsi"], [c.short[lang]]]}
			/>
			<Feature course={c.slug}>
				<p className="eyebrow">
					{labels.course[lang]} / {c.short[lang]}
				</p>
				<h1>{c.title[lang]}</h1>
				<CourseFacts lang={lang} />
				<div className="actions">
					<a className="btn primary" href={url(programPath(c), lang)}>
						{labels.program[lang]}{" "}
						<span className="arrow" aria-hidden="true">
							→
						</span>
					</a>
					<a className="btn" href={url(admissionPath(c), lang)}>
						{labels.openCall[lang]}
					</a>
				</div>
			</Feature>
			<div className="wrap content stack">
				<section className="practice">
					<h2>
						{
							tr(
								"A chi è rivolto",
								"Who this course is for",
								"A quién va dirigido",
							)[lang]
						}
					</h2>
					<p>{c.audience[lang]}</p>
				</section>
				<section className="practice outcomes">
					<h2>
						{tr("Cosa imparerai", "What you’ll learn", "Qué aprenderás")[lang]}
					</h2>
					<ul>
						{c.outcomes.map((item) => (
							<li key={item.it}>{item[lang]}</li>
						))}
					</ul>
				</section>
				<section className="practice">
					<h2>
						{
							tr(
								"Dalla teoria alla pratica clinica",
								"From theory to clinical practice",
								"De la teoría a la práctica clínica",
							)[lang]
						}
					</h2>
					<p>{training[lang]}</p>
				</section>
				<div className="cards course-details">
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
								(c.slug === "medici"
									? labels.medicalDegree
									: labels.nursingDegree)[lang]
							}
						</p>
						<a
							className="btn"
							href={url(admissionPath(c) + "#documenti", lang)}
						>
							{labels.documents[lang]}
						</a>
					</section>
				</div>
				<dl className="facts">
					{facts.map(([name, value]) => (
						<div key={name.it}>
							<dt>{name[lang]}</dt>
							<dd>{value[lang]}</dd>
						</div>
					))}
				</dl>
				<UniversityDocuments course={c.slug} lang={lang} />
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
