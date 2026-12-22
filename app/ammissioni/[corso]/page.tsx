import { attachmentGuide } from "@/lib/admissions/attachments";
import { ClinicalGuide } from "@/app/_components/clinical-guide";
import { windows, signup, closed } from "@/lib/admissions/server";
import { dateTime, lastOpenMinute } from "@/lib/admissions/form";
import { cookies } from "next/headers";
import { Intro, NextStep, Site, Trail } from "@/app/_components/site";
import {
	type CourseRoute,
	findCourse,
	coursePath,
	admissionPath,
} from "@/lib/courses";
import { language, labels, tr, pageMeta, nav, url } from "@/lib/site";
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
	const guide = attachmentGuide(c.slug);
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
							{call.active
								? tr(
										"Candidature aperte",
										"Applications open",
										"Solicitudes abiertas",
									)[lang]
								: closed[lang]}{" "}
							· {call.version}
						</p>
						<p>
							{dateTime(call.opens_at, lang)} –{" "}
							{lastOpenMinute(call.closes_at, lang)} (
							{tr("ora di Roma", "Rome time", "hora de Roma")[lang]})
						</p>
						{call.active && logged && (
							<a className="btn primary" href={url("/area", lang)}>
								{languages[lang].area}
							</a>
						)}
					</div>
				) : (
					<p className="lead">
						{
							tr(
								"Le date di apertura e chiusura sono da confermare. Puoi già registrarti e preparare i documenti.",
								"Application dates are awaiting confirmation. You can already register and prepare your documents.",
								"Las fechas están pendientes de confirmación. Ya puedes registrarte y preparar tus documentos.",
							)[lang]
						}
					</p>
				)}
				<p>
					{
						(c.slug === "medici" ? labels.medicalDegree : labels.nursingDegree)[
							lang
						]
					}{" "}
					{
						tr(
							"La quota di iscrizione è da confermare.",
							"The enrolment fee is awaiting confirmation.",
							"El importe de la matrícula está pendiente de confirmación.",
						)[lang]
					}
				</p>
				<section className="stack" id="documenti">
					<h2>{labels.documents[lang]}</h2>
					<p>
						{
							tr(
								"Prepara un PDF separato per ogni documento, fino a 20 MB ciascuno. Scrivi la motivazione direttamente nel modulo, in massimo 500 caratteri inclusi gli spazi.",
								"Prepare a separate PDF for each document, up to 20 MB each. Enter your motivation in the form using up to 500 characters including spaces.",
								"Prepara un PDF por documento, de hasta 20 MB cada uno. Escribe tu motivación en el formulario en un máximo de 500 caracteres, incluidos los espacios.",
							)[lang]
						}
					</p>
					<h3>{tr("Per tutti", "For everyone", "Para todos")[lang]}</h3>
					<ul>
						{(["cv", "degreeCopy"] as const).map((k) => (
							<li key={k}>
								<strong>{guide[k].label[lang]}</strong> · {guide[k].hint[lang]}
							</li>
						))}
					</ul>
					<h3>
						{
							tr(
								"In più, se non hai alcuna cittadinanza UE",
								"Additional documents if you hold no EU citizenship",
								"Documentos adicionales si no tienes ninguna ciudadanía de la UE",
							)[lang]
						}
					</h3>
					<ul>
						{(
							[
								"registration",
								"identity",
								"passport",
								"employment",
								"endorsement",
								"commitment",
							] as const
						).map((k) => (
							<li key={k}>
								<strong>{guide[k].label[lang]}</strong> · {guide[k].hint[lang]}
							</li>
						))}
					</ul>
					<p>
						{
							tr(
								"Se eserciti in un Paese diverso da quello in cui hai conseguito il titolo, allega anche il riconoscimento del titolo nel Paese di esercizio.",
								"If you practise in a different country from the one that issued your degree, also attach proof of recognition in the country where you practise.",
								"Si ejerces en un país distinto al que expidió tu título, adjunta también la constancia de reconocimiento en el país donde ejerces.",
							)[lang]
						}
					</p>
				</section>
				<h2>
					{
						tr(
							"Come inviare la domanda",
							"How to submit your application",
							"Cómo enviar la solicitud",
						)[lang]
					}
				</h2>
				<p>
					{
						tr(
							"Quando le candidature sono aperte, accedi all’area riservata e scegli il corso. Puoi salvare la bozza e riprenderla più tardi. Dopo aver compilato il modulo e caricato i PDF, controlla il riepilogo e conferma l’invio. Troverai la ricevuta nell’area personale.",
							"When applications open, sign in and choose your course. You can save a draft and return later. Complete the form, upload your PDFs, review the summary and confirm submission. Your receipt will appear in your account.",
							"Cuando se abra el plazo, inicia sesión y elige el curso. Puedes guardar un borrador y retomarlo más tarde. Completa el formulario, sube los PDF, revisa el resumen y confirma el envío. El comprobante aparecerá en tu área personal.",
						)[lang]
					}
				</p>
				<div className="actions">
					<a className="text-link" href={url("/ammissioni/faq", lang)}>
						{labels.faq[lang]}
					</a>
					<a className="text-link" href={url("/contatti", lang)}>
						{nav["/contatti"][lang]}
					</a>
				</div>
				<ClinicalGuide course={c.slug} lang={lang} />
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
							"Se non hai un account, registrati con Google o con email e password. Conferma l’email per accedere. Potrai presentare la domanda quando le candidature sono aperte.",
							"New here? Register with Google or with email and password. Confirm your email to sign in. You can apply when applications are open.",
							"Si no tienes cuenta, regístrate con Google o con correo y contraseña. Confirma tu correo para acceder. Podrás presentar la solicitud cuando se abra la convocatoria.",
						)[lang]}
			</NextStep>
		</Site>
	);
}
