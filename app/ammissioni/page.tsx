import { isTrial, trialMessage } from "@/lib/admissions/form";
import { windows, openMessage, closed } from "@/lib/admissions/server";
import { Intro, NextStep, Site } from "@/app/_components/site";
import { courses, admissionPath } from "@/lib/courses";
import {
	language,
	labels,
	tr,
	pageMeta,
	nav,
	url,
	university,
} from "@/lib/site";

const path = "/ammissioni";
export function generateMetadata() {
	return pageMeta(path, nav[path], labels.status);
}

export default async function Admissions() {
	const lang = await language();
	const calls = await windows();
	return (
		<Site path={path} lang={lang}>
			<Intro title={nav[path][lang]}>
				<p className="lead">
					{
						(calls.some((c) => c.active)
							? calls.filter((c) => c.active).every(isTrial)
								? trialMessage
								: openMessage
							: calls.length
								? closed
								: labels.status)[lang]
					}
				</p>
			</Intro>
			<div className="wrap content cards">
				{courses.map((c) => (
					<section className="card stack" key={c.slug}>
						<h2>{c.name[lang]}</h2>
						<p>{c.title[lang]}</p>
						<div className="actions">
							<a className="btn primary" href={url(admissionPath(c), lang)}>
								{labels.apply[lang]}
							</a>
							<a className="btn" href={c.sheet}>
								{labels.sheet[lang]}
							</a>
						</div>
					</section>
				))}
			</div>
			<NextStep
				title={
					tr(
						"Documenti e scadenze",
						"Documents and deadlines",
						"Documentación y plazos",
					)[lang]
				}
				actions={
					<>
						<a className="btn" href={university.bando}>
							{labels.call[lang]}
						</a>
						<a className="text-link" href={url("/ammissioni/faq", lang)}>
							{labels.faq[lang]}
						</a>
					</>
				}
			>
				{
					tr(
						"Consulta l’Allegato 2 del bando per verificare il codice del corso, le scadenze e gli importi. Se il corso non è in elenco, contatta la segreteria prima di procedere.",
						"Check Annex 2 of the call for the course code, deadlines and fees. If the course is missing, contact the admissions office before applying.",
						"Consulta el anexo 2 de la convocatoria para comprobar el código, los plazos y los importes. Si el curso no figura en la lista, contacta con la secretaría antes de continuar.",
					)[lang]
				}
			</NextStep>
		</Site>
	);
}
