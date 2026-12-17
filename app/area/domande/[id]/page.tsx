import { redirect, notFound } from "next/navigation";
import { Site } from "@/app/_components/site";
import { languages } from "@/lib/access-copy";
import { language, tr, url } from "@/lib/site";
import { findCourse } from "@/lib/courses";
import { states, type Application } from "@/lib/admissions/form";
import { management, records, signedIn } from "@/lib/admissions/server";
import { Receipt } from "../../candidatura/receipt";
import { manageCall } from "../actions";
export const metadata = { robots: { index: false } };
export default async function Detail({
	params,
	searchParams,
}: {
	params: Promise<{ id: string }>;
	searchParams: Promise<{ status?: string }>;
}) {
	const user = await signedIn();
	if (!management(user)) redirect("/area");
	const { id } = await params,
		{ status } = await searchParams,
		lang = await language(),
		t = languages[lang];
	if (!/^[a-f0-9-]{36}$/.test(id)) notFound();
	const [a] = await records<Application>(
		"applications?id=eq." + id + "&submitted_at=not.is.null",
		user.token,
	);
	if (!a) notFound();
	const [call] = await records<{ slug: string }>(
		"admission_calls?edition=eq." + a.edition,
		user.token,
	);
	const course = findCourse(call.slug);
	return (
		<Site path={"/area/domande/" + id} lang={lang}>
			<div className="wrap content stack m5">
				<a className="text-link" href={url("/area/domande", lang)}>
					← {tr("Domande di ammissione", "Applications", "Solicitudes")[lang]}
				</a>
				<p className="eyebrow">{course.short[lang]} · 2026/2027</p>
				<h1>
					{String(a.answers.firstName)} {String(a.answers.lastName)}
				</h1>
				<a className="text-link" href={"mailto:" + a.email}>
					{a.email}
				</a>
				{status && <p role="status">{status === "done" ? t.done : t.failed}</p>}
				{["submitted", "review", "integration"].includes(a.state) && (
					<details className="card">
						<summary>
							{
								tr(
									"Aggiorna lo stato o chiedi un’integrazione",
									"Update status or request information",
									"Actualizar estado o solicitar información",
								)[lang]
							}
						</summary>
						<form action={manageCall} className="stack">
							<input type="hidden" name="lang" value={lang} />
							<input type="hidden" name="target" value={id} />
							<input type="hidden" name="revision" value={a.revision} />
							<label>
								{tr("Aggiornamento", "Update", "Actualización")[lang]}
								<select name="step">
									{["review", "integration", "correction", "withdrawn"].map(
										(k) => (
											<option value={k} key={k}>
												{states[k][lang]}
											</option>
										),
									)}
								</select>
							</label>
							<label>
								{
									tr(
										"Messaggio visibile al candidato. Per le integrazioni indica modalità e termine. Registra il ritiro solo su richiesta.",
										"Message visible to the applicant. Specify how and when to respond. Record withdrawal only on request.",
										"Mensaje visible para el solicitante. Indica el modo y plazo de respuesta. Registra la retirada solo a petición.",
									)[lang]
								}
								<textarea name="note" maxLength={3000} rows={4} required />
							</label>
							<button type="submit" className="btn primary">
								{
									tr(
										"Pubblica e notifica",
										"Publish and notify",
										"Publicar y notificar",
									)[lang]
								}
							</button>
						</form>
					</details>
				)}
				<Receipt course={course.slug} a={a} user={user} lang={lang} />
			</div>
		</Site>
	);
}
