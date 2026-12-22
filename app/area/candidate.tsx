import { courses } from "@/lib/courses";
import { type Language, url, tr } from "@/lib/site";
import {
	records,
	applicationFiles,
	identity,
	ownApplications,
	windows,
	closed,
	type User,
} from "@/lib/admissions/server";
import {
	dateTime,
	lastOpenMinute,
	states,
	issues,
	missingAttachments,
} from "@/lib/admissions/form";
import { languages } from "@/lib/access-copy";

export async function Candidate({
	user,
	lang,
}: {
	user: User;
	lang: Language;
}) {
	const profile = await identity(user);
	if (!profile) return <p>{languages[lang].denied}</p>;
	const [calls, editions, applications, enrolments] = await Promise.all([
		windows(),
		records<{ edition: string; slug: string }>(
			"admission_calls?select=edition,slug",
			user.token,
		),
		ownApplications(user),
		records<{ edition: string }>(
			"enrolments?select=edition&person=eq." + user.id,
			user.token,
		),
	]);
	const ready = new Set(
		await Promise.all(
			applications
				.filter(
					(a) =>
						!a.submitted_at &&
						!issues(a.answers).length &&
						calls.some(
							(c) =>
								c.active &&
								c.edition === a.edition &&
								a.call_version === c.version,
						),
				)
				.map(async (a) =>
					missingAttachments(
						a.answers,
						await applicationFiles(a.id, user.token),
					).length === 0
						? a.id
						: null,
				),
		),
	);
	return (
		<div className="stack m5">
			<p>
				{profile.first_name} {profile.last_name} ·{" "}
				{tr("Email verificata", "Verified email", "Correo verificado")[lang]} ·{" "}
				{user.email}
			</p>
			<h2>{languages[lang].application}</h2>
			{!calls.length && !applications.length && !enrolments.length && (
				<p className="m5-bar">
					{
						tr(
							"Il tuo account è attivo. Le date di apertura dei corsi sono da confermare. Quando si apriranno le candidature potrai iniziare da qui.",
							"Your account is active. Opening dates are yet to be confirmed. When applications open you can start here.",
							"Tu cuenta está activa. Las fechas de apertura están pendientes de confirmación. Cuando se abra la convocatoria podrás empezar aquí.",
						)[lang]
					}
				</p>
			)}
			<div className="cards">
				{courses.map((course) => {
					const ed = editions.find((e) => e.slug === course.slug);
					const call = calls.find((c) => c.slug === course.slug),
						a = applications.find((a) => a.edition === ed?.edition);
					const enrolled = enrolments.some((e) => e.edition === ed?.edition);
					const start = "/area/candidatura/" + course.slug;
					const canSubmit = a && ready.has(a.id);
					return (
						<section className="card stack" key={course.slug}>
							<p className="eyebrow">{course.short[lang]} · 2026/2027</p>
							<h3>{course.title[lang]}</h3>
							{enrolled && (
								<strong>
									{
										tr(
											"Iscrizione registrata",
											"Enrolment registered",
											"Matrícula registrada",
										)[lang]
									}
								</strong>
							)}
							{a && (
								<p>
									<strong>{states[a.state][lang]}</strong> ·{" "}
									{dateTime(a.updated_at, lang)}
								</p>
							)}
							{a?.state === "admitted" && (
								<a className="text-link" href={url(start, lang) + "#clinical"}>
									{
										tr(
											"Documenti per l’attività clinica",
											"Clinical training documents",
											"Documentos para las prácticas clínicas",
										)[lang]
									}
								</a>
							)}
							{a?.submitted_at ? (
								<a href={url(start, lang)} className="btn access">
									{
										tr(
											"Vedi domanda e stato",
											"View application and status",
											"Ver solicitud y estado",
										)[lang]
									}
								</a>
							) : (
								<>
									{!enrolled && (
										<p>
											{call?.active
												? tr("Scadenza", "Deadline", "Plazo")[lang] +
													" · " +
													lastOpenMinute(call.closes_at, lang) +
													" (Roma)"
												: closed[lang]}
										</p>
									)}
									{!a &&
									call?.active &&
									!enrolled &&
									applications.some((x) => x.state === "draft") ? (
										<p>
											{
												tr(
													"Hai già una bozza per l’altro corso. Puoi avere una sola bozza alla volta.",
													"You have a draft for the other course. Only one draft is allowed at a time.",
													"Ya tienes un borrador para el otro curso. Solo puedes tener uno a la vez.",
												)[lang]
											}
										</p>
									) : (
										(a || (call?.active && !enrolled)) && (
											<a
												href={url(start, lang) + (canSubmit ? "&review=1" : "")}
												className="btn primary"
											>
												{!call?.active
													? tr("Vedi bozza", "View draft", "Ver borrador")[lang]
													: canSubmit
														? tr(
																"Rivedi e invia",
																"Review and submit",
																"Revisar y enviar",
															)[lang]
														: a
															? tr(
																	"Riprendi la bozza",
																	"Resume draft",
																	"Retomar borrador",
																)[lang]
															: tr(
																	"Inizia la domanda",
																	"Start application",
																	"Iniciar solicitud",
																)[lang]}
											</a>
										)
									)}
								</>
							)}
						</section>
					);
				})}
			</div>
		</div>
	);
}
