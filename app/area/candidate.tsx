import { courses } from "@/lib/courses";
import { type Language, url, tr } from "@/lib/site";
import {
	records,
	identity,
	ownApplications,
	windows,
	closed,
	type User,
} from "@/lib/admissions/server";
import { dateTime, states } from "@/lib/admissions/form";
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
	return (
		<div className="stack m5">
			<p>
				{profile.first_name} {profile.last_name} ·{" "}
				{tr("Email verificata", "Verified email", "Correo verificado")[lang]} ·{" "}
				{user.email}
			</p>
			<h2>{languages[lang].application}</h2>
			<div className="cards">
				{courses.map((course) => {
					const ed = editions.find((e) => e.slug === course.slug);
					const call = calls.find((c) => c.slug === course.slug),
						a = applications.find((a) => a.edition === ed?.edition);
					const enrolled = enrolments.some((e) => e.edition === ed?.edition);
					const start = "/area/candidatura/" + course.slug;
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
													dateTime(call.closes_at, lang) +
													" (Roma)"
												: closed[lang]}
										</p>
									)}
									{(a || (call?.active && !enrolled)) && (
										<a href={url(start, lang)} className="btn primary">
											{!call?.active
												? tr("Vedi bozza", "View draft", "Ver borrador")[lang]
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
