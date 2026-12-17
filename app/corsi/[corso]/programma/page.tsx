import { Intro, Site, Trail } from "@/app/_components/site";
import {
	type CourseRoute,
	findCourse,
	coursePath,
	programPath,
	admissionPath,
	numberOf,
} from "@/lib/courses";
import { language, labels, pageMeta, nav, url } from "@/lib/site";

export async function generateMetadata({ params }: CourseRoute) {
	const c = findCourse((await params).corso);
	return pageMeta(programPath(c), c.heading, c.description);
}
export default async function Program({ params }: CourseRoute) {
	const lang = await language(),
		c = findCourse((await params).corso),
		path = programPath(c);
	return (
		<Site path={path} lang={lang}>
			<Trail
				lang={lang}
				items={[
					[nav["/corsi"][lang], "/#corsi"],
					[c.short[lang], coursePath(c)],
					[labels.program[lang]],
				]}
			/>
			<Intro title={c.heading[lang]} tone={c.slug}>
				<div className="actions">
					<strong>
						{c.modules.length} {labels.modules[lang]} · 20 CFU
					</strong>
					<a className="btn primary" href={url(admissionPath(c), lang)}>
						{labels.openCall[lang]}
					</a>
				</div>
			</Intro>
			<div className="wrap content stack">
				<p>{labels.provisional[lang]}</p>
				<ol className="modules">
					{c.modules.map((m, i) => (
						<li key={m.title.it} id={`mod-${numberOf(i)}`}>
							<a href={url(`${path}/${numberOf(i)}`, lang)}>
								<span className="index">{numberOf(i)}</span>
								<strong>{m.title[lang]}</strong>
								<span>{m.credits} CFU</span>
								<span className="arrow" aria-hidden="true">
									›
								</span>
							</a>
						</li>
					))}
				</ol>
				<div className="actions">
					<a className="btn" href={url(coursePath(c), lang)}>
						{labels.course[lang]}
					</a>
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
