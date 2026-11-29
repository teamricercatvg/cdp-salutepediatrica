import Link from "next/link";
import { redirect } from "next/navigation";
import { backend, session } from "../../lib/access";
import { languages, locale } from "../../lib/access-copy";
import { logout } from "../login/actions";
import { manage } from "./actions";
type Role = "teacher" | "tutor" | "admin" | "manager" | "student";
type Entry = {
	email: string;
	display_name: string;
	roles: Role[];
	language: string;
	person: string | null;
};
export default async function Area({
	searchParams,
}: {
	searchParams: Promise<Record<string, string>>;
}) {
	const q = await searchParams,
		user = await session();
	if (!user) redirect("/login");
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
	const candidates = !user.roles.length
		? await backend(
				"/rest/v1/applications?select=id&person=eq." + user.id,
				undefined,
				user.token,
			)
		: null;
	const applications: { id: string }[] = candidates?.ok
		? await candidates.json()
		: [];
	return (
		<main lang={lang} className="account">
			<Link href="/">Tor Vergata · Salute Pediatrica Globale</Link>
			<nav>
				{Object.keys(languages).map((l) => (
					<Link key={l} href={"/area?lang=" + l}>
						{l.toUpperCase()}
					</Link>
				))}
			</nav>
			<h1>{staff ? t.users : t.area}</h1>
			<p>
				{user.email} ·{" "}
				{user.roles.map((r) => t[r as Role]).join(", ") || t.denied}
			</p>
			<form action={logout}>
				<button type="submit">{t.logout}</button>
			</form>
			{applications.length > 0 && (
				<section>
					<h2>{t.application}</h2>
					{applications.map((a) => (
						<p key={a.id}>{a.id}</p>
					))}
				</section>
			)}
			{staff && (
				<>
					{q.status && (
						<p role="status">{q.status === "done" ? t.done : t.failed}</p>
					)}
					<section>
						<h2>{t.invite}</h2>
						<form action={manage}>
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
					</section>
					{entries.map((e) => (
						<section key={e.email}>
							<h2>{e.display_name}</h2>
							<p>
								{e.email} · {e.roles.map((r) => t[r]).join(", ")} ·{" "}
								{e.roles.length ? (e.person ? t.active : t.pending) : t.revoked}
							</p>
							{e.email !== user.email &&
								(admin || !e.roles.includes("admin")) && (
									<form action={manage}>
										{language}
										<input type="hidden" name="email" value={e.email} />
										<input type="hidden" name="language" value={e.language} />
										{e.person && (
											<>
												<label>
													{t.role}
													<select
														name="role"
														defaultValue={
															e.roles.length === 2 ? "both" : e.roles[0]
														}
													>
														{options}
													</select>
												</label>
												<button type="submit" name="operation" value="roles">
													{t.update}
												</button>
											</>
										)}
										{!e.person && e.roles.length > 0 && (
											<button type="submit" name="operation" value="resend">
												{t.resend}
											</button>
										)}
										{e.roles.length > 0 && (
											<button type="submit" name="operation" value="revoke">
												{t.revoke}
											</button>
										)}
									</form>
								)}
						</section>
					))}
				</>
			)}
		</main>
	);
}
