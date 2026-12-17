import Link from "next/link";
import { Site } from "../_components/site";
import { language, tr, url, nav } from "@/lib/site";
import { languages } from "../../lib/access-copy";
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
		lang = await language(),
		t = languages[lang];
	const mode = q.token ? "set" : q.mode === "recover" ? "recover" : "login";
	const title = t[mode];
	const status = ["error", "expired", "sent", "saved"].find(
		(s) => s === q.status,
	) as "error" | "expired" | "sent" | "saved" | undefined;
	return (
		<Site path="/login" lang={lang} query={q}>
			<div className="wrap signin">
				<div className="stack">
					<p className="eyebrow">{t.area}</p>
					<h1>{title}</h1>
					<p className="lead">
						{mode === "login"
							? tr(
									"Usa le credenziali del tuo account. Per informazioni sulle candidature consulta la sezione Ammissioni.",
									"Use your account credentials. For information on applying, see Admissions.",
									"Introduce las credenciales de tu cuenta. Para solicitar la admisión, consulta Admisiones.",
								)[lang]
							: mode === "recover"
								? tr(
										"Inserisci l’indirizzo email del tuo account per ricevere il link di recupero.",
										"Enter your account email address to receive a reset link.",
										"Introduce el correo de tu cuenta para recibir el enlace de recuperación.",
									)[lang]
								: t.hint}
					</p>
					<a
						className="text-link"
						href={url(mode === "login" ? "/ammissioni" : "/contatti", lang)}
					>
						{nav[mode === "login" ? "/ammissioni" : "/contatti"][lang]}
					</a>
				</div>
				<div className="account card stack">
					{status && (
						<p
							role="status"
							className={
								status === "error" || status === "expired" ? "error" : "success"
							}
						>
							{t[status]}
						</p>
					)}
					<form action={submit}>
						<input type="hidden" name="mode" value={mode} />
						<input type="hidden" name="lang" value={lang} />
						{mode !== "set" && (
							<label>
								Email
								<input
									name="email"
									type="email"
									autoComplete="username"
									required
								/>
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
						<button className="btn primary" type="submit">
							{title}
						</button>
					</form>
					<Link
						className="text-link"
						prefetch={false}
						href={{
							pathname: "/login",
							query: { lang, mode: mode === "recover" ? "login" : "recover" },
						}}
					>
						{mode === "recover" ? t.login : t.recover}
					</Link>
				</div>
			</div>
		</Site>
	);
}
