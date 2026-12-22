import { redirect } from "next/navigation";
import { Site } from "@/app/_components/site";
import { backend } from "@/lib/access";
import { language, tr, url } from "@/lib/site";
import { dateTime } from "@/lib/admissions/form";
import { management, records, signedIn } from "@/lib/admissions/server";

export const metadata = { robots: { index: false } };
const path = "/area/studenti";
type Account = {
	id: string;
	email?: string;
	created_at: string;
	email_confirmed_at?: string;
	app_metadata?: { cdp_signup?: boolean };
};

// Only server-controlled signup metadata and database roles identify students.
// Never forward an Auth response or its metadata to a client component.
async function students(token: string, page: number) {
	const size = 100;
	const response = await backend(
		"/auth/v1/admin/users?page=" + page + "&per_page=" + size,
		undefined,
		undefined,
		true,
	);
	if (!response.ok) throw Error("Student directory unavailable");
	const { users }: { users: Account[] } = await response.json();
	const roles = users.length
		? await records<{ person: string; role: string }>(
				"staff_roles?select=person,role&person=in.(" +
					users.map((u) => u.id).join(",") +
					")",
				token,
			)
		: [];
	const students = new Set(
		roles.filter((r) => r.role === "student").map((r) => r.person),
	);
	const staff = new Set(
		roles.filter((r) => r.role !== "student").map((r) => r.person),
	);
	const entries = users
		.filter(
			(u) =>
				u.email &&
				!staff.has(u.id) &&
				(students.has(u.id) || u.app_metadata?.cdp_signup === true),
		)
		.map((u) => ({
			email: u.email,
			created: u.created_at,
			verified: !!u.email_confirmed_at,
			student: students.has(u.id),
		}));
	const total = response.headers.get("x-total-count");
	return {
		entries,
		more: total ? Number(total) > page * size : users.length === size,
	};
}

export default async function Students({
	searchParams,
}: {
	searchParams: Promise<{ page?: string }>;
}) {
	const user = await signedIn();
	if (!management(user)) redirect("/area");
	const lang = await language();
	const page = Math.max(
		1,
		Math.min(
			100000,
			Number.parseInt((await searchParams).page ?? "1", 10) || 1,
		),
	);
	const result = await students(user.token, page).catch(() => null);
	return (
		<Site path={path} lang={lang}>
			<div className="wrap content stack m5">
				<a className="text-link" href={url("/area", lang)}>
					← {tr("Pannello di gestione", "Dashboard", "Panel de gestión")[lang]}
				</a>
				<h1>
					{
						tr(
							"Account studenti",
							"Student accounts",
							"Cuentas de estudiantes",
						)[lang]
					}
				</h1>
				<p>
					{
						tr(
							"Sono inclusi i candidati registrati anche senza domanda. La registrazione non implica l’iscrizione al corso.",
							"Registered applicants are included even before applying. Registration does not mean course enrolment.",
							"Se incluyen los candidatos registrados aunque no hayan presentado una solicitud. El registro no implica la matrícula.",
						)[lang]
					}
				</p>
				{!result ? (
					<p role="alert">
						{
							tr(
								"Elenco non disponibile. Riprova più tardi.",
								"Directory unavailable. Try again later.",
								"Lista no disponible. Inténtalo más tarde.",
							)[lang]
						}
					</p>
				) : (
					<>
						<ul className="student-accounts">
							{result.entries.map((entry) => (
								<li key={entry.email}>
									<strong>{entry.email}</strong>
									<span>
										{entry.student
											? tr("Studente", "Student", "Estudiante")[lang]
											: tr("Candidato", "Applicant", "Candidato")[lang]}
									</span>
									<span>
										{entry.verified
											? tr(
													"Email confermata",
													"Email confirmed",
													"Correo confirmado",
												)[lang]
											: tr(
													"Email da confermare",
													"Email pending confirmation",
													"Correo por confirmar",
												)[lang]}
									</span>
									<time dateTime={entry.created}>
										{tr("Creato il", "Created", "Creada el")[lang]}{" "}
										{dateTime(entry.created, lang)}
									</time>
								</li>
							))}
						</ul>
						{!result.entries.length && (
							<p>
								{
									tr(
										"Nessun account studente in questa pagina.",
										"No student accounts on this page.",
										"No hay cuentas de estudiantes en esta página.",
									)[lang]
								}
							</p>
						)}
						<div className="actions">
							{page > 1 && (
								<a
									className="btn"
									href={url(path, lang) + "&page=" + (page - 1)}
								>
									{tr("Precedente", "Previous", "Anterior")[lang]}
								</a>
							)}
							{result.more && (
								<a
									className="btn"
									href={url(path, lang) + "&page=" + (page + 1)}
								>
									{tr("Successiva", "Next", "Siguiente")[lang]}
								</a>
							)}
						</div>
					</>
				)}
			</div>
		</Site>
	);
}
