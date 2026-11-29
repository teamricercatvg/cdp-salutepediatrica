import Link from "next/link";
import { languages, locale } from "../../lib/access-copy";
import { submit } from "./actions";
export const metadata = {
	referrer: "no-referrer" as const,
	robots: { index: false },
};
export default async function Login({
	searchParams,
}: {
	searchParams: Promise<Record<string, string>>;
}) {
	const q = await searchParams,
		lang = locale(q.lang),
		t = languages[lang];
	const mode = q.token ? "set" : q.mode === "recover" ? "recover" : "login";
	const title = t[mode];
	const status = ["error", "expired", "sent", "saved"].find(
		(s) => s === q.status,
	) as "error" | "expired" | "sent" | "saved" | undefined;
	return (
		<main className="account" lang={lang}>
			<Link href="/">Tor Vergata · Salute Pediatrica Globale</Link>
			<nav>
				{Object.keys(languages).map((l) => (
					<Link key={l} href={{ pathname: "/login", query: { ...q, lang: l } }}>
						{l.toUpperCase()}
					</Link>
				))}
			</nav>
			<h1>{title}</h1>
			{status && <p role="status">{t[status]}</p>}
			<form action={submit}>
				<input type="hidden" name="mode" value={mode} />
				<input type="hidden" name="lang" value={lang} />
				{mode !== "set" && (
					<label>
						Email
						<input name="email" type="email" autoComplete="username" required />
					</label>
				)}
				{mode !== "recover" && (
					<label>
						{t.password}
						<input
							name="password"
							type="password"
							required
							minLength={mode === "set" ? 12 : 1}
							autoComplete={
								mode === "set" ? "new-password" : "current-password"
							}
						/>
					</label>
				)}
				{mode === "set" && (
					<>
						<small>{t.hint}</small>
						<label>
							{t.confirm}
							<input
								name="confirm"
								type="password"
								autoComplete="new-password"
								required
								minLength={12}
							/>
						</label>
						<input type="hidden" name="token" value={q.token} />
						<input type="hidden" name="type" value={q.type} />
					</>
				)}
				<button type="submit">{title}</button>
			</form>
			<Link
				href={{
					pathname: "/login",
					query: { lang, mode: mode === "recover" ? "login" : "recover" },
				}}
			>
				{mode === "recover" ? t.login : t.recover}
			</Link>
		</main>
	);
}
