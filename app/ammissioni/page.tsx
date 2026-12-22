import { windows, openMessage, closed, signup } from "@/lib/admissions/server";
import { cookies } from "next/headers";
import { languages } from "@/lib/access-copy";
import { Intro, Site } from "@/app/_components/site";
import { courses, admissionPath, coursePath } from "@/lib/courses";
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
	const logged = (await cookies()).has("cdp_session");
	return (
		<Site path={path} lang={lang}>
			<Intro title={nav[path][lang]}>
				<p className="lead">
					{
						(calls.some((c) => c.active)
							? openMessage
							: calls.length
								? closed
								: labels.status)[lang]
					}
				</p>
			</Intro>
			<ol className="wrap admission-steps">
				<li>
					<h2>
						{
							tr("Scegli il percorso", "Choose a course", "Elige un curso")[
								lang
							]
						}
					</h2>
					<div className="cards">
						{courses.map((c) => (
							<section className="stack" key={c.slug} aria-labelledby={c.slug}>
								<h3 id={c.slug}>{c.name[lang]}</h3>
								<p>{c.title[lang]}</p>
								<div className="actions">
									<a className="btn primary" href={url(admissionPath(c), lang)}>
										{labels.apply[lang]}{" "}
										<span className="arrow" aria-hidden="true">
											→
										</span>
									</a>
									<a className="text-link" href={url(coursePath(c), lang)}>
										{
											tr(
												"Dettagli del corso",
												"Course details",
												"Detalles del curso",
											)[lang]
										}
									</a>
								</div>
							</section>
						))}
					</div>
				</li>
				<li>
					<h2>
						{
							tr(
								"Verifica documenti e scadenze",
								"Check documents and deadlines",
								"Consulta los documentos y plazos",
							)[lang]
						}
					</h2>
					<div className="stack">
						<p>
							{
								tr(
									"Scegli «Come candidarsi» per vedere le date del corso e gli allegati richiesti in base alla cittadinanza. Prepara il CV e il titolo di studio in due PDF separati. La quota di iscrizione è da confermare.",
									"Select “How to apply” to check the application dates and the documents required for your citizenship. Prepare your CV and degree certificate as separate PDFs. The enrolment fee is awaiting confirmation.",
									"Elige «Cómo postularse» para consultar los plazos y los documentos que necesitas según tu ciudadanía. Prepara el currículum y el título en dos PDF separados. El importe de la matrícula está pendiente de confirmación.",
								)[lang]
							}
						</p>
						<div className="actions">
							<a className="text-link" href={url("/ammissioni/faq", lang)}>
								{labels.faq[lang]}
							</a>
						</div>
					</div>
				</li>
				<li>
					<h2>
						{logged
							? languages[lang].area
							: tr(
									"Accedi o registrati",
									"Sign in or register",
									"Inicia sesión o regístrate",
								)[lang]}
					</h2>
					<div className="stack">
						<p>
							{
								tr(
									"L’accesso all’area riservata non equivale alla candidatura. Puoi inviare la domanda solo quando le candidature per il tuo corso sono aperte.",
									"Signing in does not submit an application. You can apply only when applications are open for your course.",
									"Iniciar sesión no equivale a presentar la solicitud. Solo puedes enviarla cuando esté abierta la convocatoria de tu curso.",
								)[lang]
							}
						</p>
						<div className="actions">
							<a className="btn" href={url(logged ? "/area" : "/login", lang)}>
								{logged ? languages[lang].area : languages[lang].login}
							</a>
							{!logged && (
								<a
									className="text-link"
									href={`/login?mode=register&lang=${lang}`}
								>
									{signup[lang]}
								</a>
							)}
						</div>
					</div>
				</li>
			</ol>
			<div className="wrap content">
				<a
					className="text-link"
					href={university.bando}
					hrefLang="it"
					target="_blank"
					rel="noreferrer"
				>
					{labels.call[lang]} ↗
				</a>
			</div>
		</Site>
	);
}
