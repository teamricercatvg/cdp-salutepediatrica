import { romeInput } from "@/lib/admissions/rome";
import { redirect } from "next/navigation";
import { Site } from "@/app/_components/site";
import { languages } from "@/lib/access-copy";
import { language, tr, url } from "@/lib/site";
import { courses } from "@/lib/courses";
import {
	dateTime,
	states,
	type Application,
	type WindowInfo,
} from "@/lib/admissions/form";
import { management, records, signedIn } from "@/lib/admissions/server";
import { manageCall } from "./actions";
export const metadata = { robots: { index: false } };
const path = "/area/domande";
export default async function Inbox({
	searchParams,
}: {
	searchParams: Promise<Record<string, string>>;
}) {
	const user = await signedIn();
	if (!management(user)) redirect("/area");
	const q = await searchParams,
		lang = await language(),
		t = languages[lang];
	const calls = await records<WindowInfo & { enabled: boolean }>(
		"admission_calls?order=slug.desc",
		user.token,
	);
	const drafts = await records<{ edition: string; total: number }>(
		"rpc/admission_draft_counts",
		user.token,
		{},
	).catch(() => null);
	const page = Math.max(1, Math.min(100000, Number.parseInt(q.page, 10) || 1));
	const selected = calls.find((c) => c.slug === q.course);
	const search = String(q.search ?? "")
		.trim()
		.replace(/[^\p{L}\p{M}\d@. '+-]/gu, "")
		.slice(0, 100);
	const query = new URLSearchParams({
		select:
			"id,edition,state,submitted_at,email,answers->>firstName,answers->>lastName,files:documents!documents_application_fkey(status)",
		submitted_at: "not.is.null",
		"files.admission_kind": "not.is.null",
		order: "submitted_at.desc,id.asc",
		limit: "26",
		offset: String((page - 1) * 25),
	});
	if (selected) query.set("edition", "eq." + selected.edition);
	if (Object.hasOwn(states, q.state)) query.set("state", "eq." + q.state);
	if (search)
		query.set(
			"or",
			"(" +
				["email", "answers->>firstName", "answers->>lastName"]
					.map((key) => key + '.ilike."*' + search + '*"')
					.join(",") +
				")",
		);
	const results = await records<
		Application & {
			firstName: string;
			lastName: string;
			files: { status: string }[];
		}
	>("applications?" + query, user.token);
	const link = (n: number) =>
		path + "?" + new URLSearchParams({ ...q, lang, page: String(n) });
	const name = (slug?: string) =>
		courses.find((c) => c.slug === slug)?.short[lang];
	return (
		<Site path={path} query={q} lang={lang}>
			<div className="wrap content stack m5">
				<a className="text-link" href={url("/area", lang)}>
					← {t.area}
				</a>
				<h1>
					{
						tr(
							"Domande di ammissione",
							"Applications",
							"Solicitudes de admisión",
						)[lang]
					}
				</h1>
				<section className="card stack">
					<h2>
						{tr("Bozze salvate", "Saved drafts", "Borradores guardados")[lang]}
					</h2>
					{drafts ? (
						<ul>
							{calls.map((c) => (
								<li key={c.edition}>
									{name(c.slug)} ·{" "}
									<strong>
										{drafts.find((d) => d.edition === c.edition)?.total ?? 0}
									</strong>
								</li>
							))}
						</ul>
					) : (
						<p>
							{
								tr(
									"Conteggio non disponibile",
									"Count unavailable",
									"Recuento no disponible",
								)[lang]
							}
						</p>
					)}
				</section>
				{q.status && (
					<p role="status">{q.status === "done" ? t.done : t.failed}</p>
				)}
				<a className="btn" href={url("/area/domande/anteprima", lang)}>
					{
						tr(
							"Anteprima del modulo",
							"Application preview",
							"Vista previa del formulario",
						)[lang]
					}
				</a>
				<details className="card">
					<summary>
						{
							tr(
								"Apertura e scadenze",
								"Opening and deadlines",
								"Apertura y plazos",
							)[lang]
						}{" "}
						· 2026/2027
					</summary>
					<p>
						{
							tr(
								"Inserisci data e ora di Roma. Evita le ore ambigue del cambio di orario.",
								"Enter dates and times in Rome time. Avoid ambiguous times during clock changes.",
								"Introduce fecha y hora de Roma. Evita las horas ambiguas del cambio horario.",
							)[lang]
						}
					</p>
					<div className="cards">
						{calls.map((c) => (
							<form className="stack" key={c.edition} action={manageCall}>
								<h3>{name(c.slug)}</h3>
								<input type="hidden" name="op" value="config" />
								<input type="hidden" name="target" value={c.edition} />
								<input type="hidden" name="lang" value={lang} />
								<label>
									{
										tr(
											"Codice e versione del bando",
											"Call code and version",
											"Código y versión de convocatoria",
										)[lang]
									}
									<input
										name="label"
										defaultValue={c.version ?? ""}
										maxLength={120}
									/>
								</label>
								{(["starts", "ends"] as const).map((k) => (
									<label key={k}>
										{k === "starts"
											? tr("Apertura", "Opening", "Apertura")[lang]
											: tr("Chiusura", "Deadline", "Cierre")[lang]}
										<input
											name={k}
											type="datetime-local"
											defaultValue={romeInput(
												k === "starts" ? c.opens_at : c.closes_at,
											)}
										/>
									</label>
								))}
								<label className="m5-check">
									<input type="checkbox" name="confirmed" />
									{
										tr(
											"Confermo bando, scadenze, procedura e condizioni privacy per la raccolta reale.",
											"I confirm the call, deadlines, procedure and privacy conditions for live applications.",
											"Confirmo convocatoria, plazos, procedimiento y condiciones de privacidad para solicitudes reales.",
										)[lang]
									}
								</label>
								<div className="actions">
									<button
										type="submit"
										className="btn primary"
										name="publish"
										value="yes"
									>
										{
											tr(
												"Pubblica finestra",
												"Publish window",
												"Publicar plazo",
											)[lang]
										}
									</button>
									{c.enabled && (
										<button
											type="submit"
											className="btn"
											name="publish"
											value="no"
										>
											{tr("Disattiva", "Disable", "Desactivar")[lang]}
										</button>
									)}
								</div>
							</form>
						))}
					</div>
				</details>
				<form className="m5-search" method="get">
					<input type="hidden" name="lang" value={lang} />
					<label>
						{
							tr(
								"Nome, cognome o email",
								"Name or email",
								"Nombre, apellido o correo",
							)[lang]
						}
						<input type="search" name="search" defaultValue={search} />
					</label>
					<label>
						{tr("Corso", "Course", "Curso")[lang]}
						<select name="course" defaultValue={selected?.slug}>
							<option value="">—</option>
							{calls.map((c) => (
								<option key={c.slug} value={c.slug}>
									{name(c.slug)}
								</option>
							))}
						</select>
					</label>
					<label>
						{tr("Stato", "Status", "Estado")[lang]}
						<select name="state" defaultValue={q.state}>
							<option value="">—</option>
							{Object.entries(states)
								.filter(([k]) => !["draft", "correction"].includes(k))
								.map(([k, l]) => (
									<option key={k} value={k}>
										{l[lang]}
									</option>
								))}
						</select>
					</label>
					<button type="submit" className="btn access">
						{tr("Filtra", "Filter", "Filtrar")[lang]}
					</button>
				</form>
				{!results.length && (
					<p>
						{
							tr(
								"Nessuna domanda inviata per questa ricerca.",
								"No submitted applications match your search.",
								"No hay solicitudes enviadas para esta búsqueda.",
							)[lang]
						}
					</p>
				)}
				<div>
					{results.slice(0, 25).map((r) => (
						<a
							key={r.id}
							className="m5-list"
							href={url(path + "/" + r.id, lang)}
						>
							<div>
								<strong>
									{r.lastName} {r.firstName}
								</strong>
								<p>{r.email}</p>
							</div>
							<div>
								{name(calls.find((c) => c.edition === r.edition)?.slug)}
								<p>{dateTime(String(r.submitted_at), lang)}</p>
							</div>
							<div>
								{states[r.state][lang]}
								<p>
									{tr("Allegati", "Attachments", "Documentos")[lang]} ·{" "}
									{r.files.length}
								</p>
							</div>
							→
						</a>
					))}
				</div>
				<div className="actions">
					{page > 1 && (
						<a className="btn" href={link(page - 1)}>
							← {page - 1}
						</a>
					)}
					{page}
					{results.length > 25 && (
						<a className="btn" href={link(page + 1)}>
							{page + 1} →
						</a>
					)}
				</div>
			</div>
		</Site>
	);
}
