import { windows, signup, closed } from "@/lib/admissions/server";
import { dateTime, isTrial, trialMessage } from "@/lib/admissions/form";
import { cookies } from "next/headers";
import { Intro, NextStep, Site, Trail } from "@/app/_components/site";
import {
	type CourseRoute,
	findCourse,
	coursePath,
	admissionPath,
} from "@/lib/courses";
import {
	language,
	labels,
	tr,
	pageMeta,
	nav,
	url,
	university,
} from "@/lib/site";
import { languages } from "@/lib/access-copy";

export async function generateMetadata({ params }: CourseRoute) {
	const c = findCourse((await params).corso);
	return pageMeta(
		admissionPath(c),
		tr(
			`Ammissioni · ${c.short.it}`,
			`Admissions · ${c.short.en}`,
			`Admisiones · ${c.short.es}`,
		),
		labels.status,
	);
}
export default async function Call({ params }: CourseRoute) {
	const lang = await language(),
		c = findCourse((await params).corso);
	const call = (await windows()).find((w) => w.slug === c.slug);
	const logged = (await cookies()).has("cdp_session");
	return (
		<Site path={admissionPath(c)} lang={lang}>
			<Trail
				lang={lang}
				items={[[nav["/ammissioni"][lang], "/ammissioni"], [c.short[lang]]]}
			/>
			<Intro
				title={labels.openCall[lang]}
				tag={`${c.name[lang]} / 2026–27`}
				tone={c.slug}
			>
				<p className="lead">{c.title[lang]}</p>
			</Intro>
			<div className="wrap content stack">
				<h2>{labels.apply[lang]}</h2>
				{call ? (
					<div className="stack">
						<p className="lead">
							{isTrial(call)
								? trialMessage[lang]
								: call.active
									? tr(
											"Candidature aperte",
											"Applications open",
											"Solicitudes abiertas",
										)[lang]
									: closed[lang]}{" "}
							· {call.version}
						</p>
						<p>
							{dateTime(call.opens_at, lang)} – {dateTime(call.closes_at, lang)}{" "}
							({tr("ora di Roma", "Rome time", "hora de Roma")[lang]})
						</p>
						{call.active && (
							<>
								<p>
									{
										tr(
											"Verifica l’email e allega il CV. Se non hai una cittadinanza UE, prepara tutti i nove documenti richiesti, incluso il CV, e il riconoscimento del titolo se applicabile. Ogni allegato va in un PDF separato. Puoi salvare e riprendere la bozza.",
											"Verify your email and attach your CV. If you have no EU citizenship, prepare all nine required documents, including your CV, plus proof of degree recognition if applicable. Use a separate PDF for each. You can save and resume your draft.",
											"Verifica tu correo y adjunta tu CV. Si no tienes ciudadanía de la UE, prepara los nueve documentos obligatorios, incluido el CV, y la constancia de reconocimiento si corresponde. Usa un PDF por documento. Puedes guardar y retomar el borrador.",
										)[lang]
									}
								</p>
								{logged && (
									<a className="btn primary" href={url("/area", lang)}>
										{languages[lang].area}
									</a>
								)}
							</>
						)}
					</div>
				) : (
					<p className="lead">
						{
							tr(
								"Il bando di Ateneo 2026/27 è pubblicato. Per questo corso attendiamo la conferma delle date e delle modalità di candidatura. Al momento non puoi inviare la domanda da questo sito.",
								"The university has published the 2026/27 call. Application dates and instructions for this course are awaiting confirmation. You cannot currently apply through this site.",
								"La Universidad ha publicado la convocatoria 2026/27. Las fechas y el procedimiento para este curso están pendientes de confirmación. Por ahora no se pueden enviar solicitudes desde este sitio.",
							)[lang]
						}
					</p>
				)}
				<p>
					{
						tr(
							"Consulta la scheda del corso per i requisiti e l’Allegato 2 del bando per scadenze e importi.",
							"See the course page for entry requirements and Annex 2 of the call for deadlines and fees.",
							"Consulta la ficha del curso para los requisitos y el anexo 2 de la convocatoria para los plazos e importes.",
						)[lang]
					}
				</p>
				<div className="actions">
					<a className="btn primary" href={university.bando}>
						{labels.call[lang]}
					</a>
					<a className="btn" href={c.sheet}>
						{labels.sheet[lang]}
					</a>
					<a className="text-link" href={url("/ammissioni/faq", lang)}>
						{labels.faq[lang]}
					</a>
					<a className="text-link" href={url("/contatti", lang)}>
						{nav["/contatti"][lang]}
					</a>
				</div>
			</div>
			<NextStep
				title={
					logged
						? languages[lang].area
						: tr(
								"Accedi o registrati",
								"Sign in or register",
								"Inicia sesión o regístrate",
							)[lang]
				}
				actions={
					<>
						{logged ? (
							<a className="btn access" href={url("/area", lang)}>
								{languages[lang].area}
							</a>
						) : (
							<>
								<a
									className="btn primary"
									href={"/login?mode=register&lang=" + lang}
								>
									{signup[lang]}
								</a>
								<a className="btn access" href={url("/login", lang)}>
									{languages[lang].login}
								</a>
							</>
						)}
						<a className="text-link" href={url(coursePath(c), lang)}>
							{tr("Torna al corso", "Back to course", "Volver al curso")[lang]}
						</a>
					</>
				}
			>
				{logged
					? tr(
							"Consulta le tue candidature e le funzioni del tuo account.",
							"View your applications and account options.",
							"Consulta tus solicitudes y las opciones de tu cuenta.",
						)[lang]
					: tr(
							"Se non hai un account, registrati con Google o con email e password. Conferma l’email per accedere. Potrai presentare la domanda quando il bando è aperto.",
							"New here? Register with Google or with email and password. Confirm your email to sign in. You can apply when applications are open.",
							"Si no tienes cuenta, regístrate con Google o con correo y contraseña. Confirma tu correo para acceder. Podrás presentar la solicitud cuando se abra la convocatoria.",
						)[lang]}
			</NextStep>
		</Site>
	);
}
