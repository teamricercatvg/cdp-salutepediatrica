import { tr, type Language } from "@/lib/site";
import {
	type Application,
	type ClinicalReview,
	dateTime,
	states,
} from "@/lib/admissions/form";
import {
	type User,
	management,
	records,
	applicationFiles,
} from "@/lib/admissions/server";
import { ClinicalUploads } from "./editor";
import { clinicalAttachments } from "@/lib/admissions/form";
import { Summary } from "./summary";
export async function Receipt({
	a,
	lang,
	user,
	course,
}: {
	course: string;
	a: Application;
	lang: Language;
	user: User;
}) {
	const files = await applicationFiles(a.id, user.token);
	const admitted = a.state === "admitted" && !!a.submitted_at;
	const reviews = admitted
		? await records<ClinicalReview>(
				"clinical_reviews?select=kind,decision,document_id,revision&application=eq." +
					a.id,
				user.token,
			)
		: [];
	const events = await records<{
		id: number;
		at_time: string;
		state: string;
		message: string;
	}>("admission_history?application=eq." + a.id + "&order=id.asc", user.token);
	return (
		<div className="stack">
			{a.submitted_at && (
				<>
					<div className="m5-receipt stack">
						<p className="eyebrow">
							{
								tr(
									"Ricevuta del sito",
									"Site receipt",
									"Comprobante del sitio",
								)[lang]
							}
						</p>
						<h2>{states[a.state][lang]}</h2>
						<strong>
							{dateTime(a.submitted_at, lang)} (Roma) · {a.email}
						</strong>
						<p>
							ID {a.id} · {a.call_version} · {a.declarations?.version} ·{" "}
							{a.declarations?.lang.toUpperCase()}
						</p>
						<p>
							{
								tr(
									"La domanda è stata ricevuta ed è in sola lettura. Questa ricevuta non sostituisce il protocollo o l’immatricolazione di Ateneo.",
									"Your application was received and is read-only. This receipt does not replace university registration or enrolment.",
									"La solicitud se ha recibido y es de solo lectura. Este comprobante no sustituye al registro ni a la matrícula de la Universidad.",
								)[lang]
							}
						</p>
					</div>
					<h2>
						{
							tr(
								"Stato della domanda",
								"Application progress",
								"Estado de la solicitud",
							)[lang]
						}
					</h2>
					<ol className="m5-events">
						{events.map((e) => (
							<li key={e.id}>
								<strong>{states[e.state][lang]}</strong> ·{" "}
								{dateTime(e.at_time, lang)}
								{e.message && <p>{e.message}</p>}
							</li>
						))}
					</ol>
				</>
			)}
			{admitted && clinicalAttachments(a.answers).length > 0 && (
				<ClinicalUploads
					key={a.id}
					lang={lang}
					course={course}
					initialFiles={files}
					answers={a.answers}
					reviews={reviews}
					staffTarget={
						management(user) && a.person !== user.id ? a.id : undefined
					}
					owner={a.person === user.id ? user.id : undefined}
					edition={a.edition}
					revision={a.revision}
					id={a.id}
				/>
			)}
			<h2>
				{a.submitted_at
					? tr("Dati inviati", "Submitted information", "Datos enviados")[lang]
					: states.draft[lang]}
			</h2>
			<Summary
				a={a.answers}
				lang={lang}
				accepted={a.declarations}
				files={files}
				course={course}
			/>
		</div>
	);
}
