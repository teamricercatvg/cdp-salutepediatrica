import { Candidate } from "./candidate";
import { tr, url } from "@/lib/site";
import { Site } from "../_components/site";
import { redirect } from "next/navigation";
import { backend, session } from "../../lib/access";
import { languages, locale } from "../../lib/access-copy";
import { logout } from "../login/actions";
import { InviteDialog } from "./invite-dialog";
import { manage } from "./actions";
import { Directory, type Entry, type Role } from "./directory";

export const metadata = { robots: { index: false } };

export default async function Area({
	searchParams,
}: {
	searchParams: Promise<Record<string, string>>;
}) {
	const q = await searchParams,
		user = await session();
	if (!user?.verified) redirect("/login");
	const profile = await backend(
		"/rest/v1/profiles?select=language&id=eq." + user.id,
		undefined,
		user.token,
	);
	const lang = locale(
			q.lang ?? (profile.ok ? (await profile.json())[0]?.language : undefined),
		),
		t = languages[lang];
	const admin = user.roles.includes("admin"),
		staff = admin || user.roles.includes("manager");
	let entries: Entry[] = [];
	if (staff) {
		const result = await backend(
			"/rest/v1/rpc/staff_directory",
			{},
			user.token,
		);
		if (!result.ok) throw Error("Directory unavailable");
		entries = await result.json();
	}
	const options = (
		[
			"teacher",
			"tutor",
			"both",
			"manager",
			...(admin ? ["admin"] : []),
		] as const
	).map((r) => (
		<option key={r} value={r}>
			{t[r as keyof typeof t]}
		</option>
	));
	const language = <input type="hidden" name="lang" value={lang} />;
	return (
		<Site
			lang={lang}
			path="/area"
			accountAction={
				<form action={logout}>
					<button className="btn access" type="submit">
						{t.logout}
					</button>
				</form>
			}
		>
			<div
				className={
					staff ? "account staff-area content" : "wrap account content"
				}
			>
				<h1>{staff ? t.users : t.area}</h1>
				{user.roles.some((r) => r !== "student") ? (
					<p>
						{user.email} · {user.roles.map((r) => t[r as Role]).join(", ")}
					</p>
				) : (
					<Candidate user={user} lang={lang} />
				)}
				{staff && (
					<div className="actions">
						<a className="btn primary" href={url("/area/domande", lang)}>
							{
								tr(
									"Domande di ammissione",
									"Applications",
									"Solicitudes de admisión",
								)[lang]
							}
						</a>
					</div>
				)}
				{staff && (
					<>
						{q.status && (
							<p role="status">{q.status === "done" ? t.done : t.failed}</p>
						)}
						<InviteDialog
							title={t.invite}
							cancel={{ it: "Annulla", en: "Cancel", es: "Cancelar" }[lang]}
						>
							<form className="invite-form" action={manage}>
								{language}
								<label>
									{t.name}
									<input name="name" required maxLength={160} />
								</label>
								<label>
									Email
									<input name="email" type="email" required maxLength={254} />
								</label>
								<label>
									{t.language}
									<select name="language" defaultValue={lang}>
										<option value="it">Italiano</option>
										<option value="en">English</option>
										<option value="es">Español</option>
									</select>
								</label>
								<label>
									{t.role}
									<select name="role">{options}</select>
								</label>
								<button type="submit" name="operation" value="invite">
									{t.invite}
								</button>
							</form>
						</InviteDialog>
						<Directory
							entries={entries}
							lang={lang}
							admin={admin}
							email={user.email}
						/>
					</>
				)}
			</div>
		</Site>
	);
}
