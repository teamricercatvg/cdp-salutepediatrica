import { windows, signup } from "@/lib/admissions/server";
import { GoogleButton } from "./google-button";
import Link from "next/link";
import { Site } from "../_components/site";
import { language, tr, url, nav } from "@/lib/site";
import { languages } from "../../lib/access-copy";
import { submit } from "./actions";
export async function generateMetadata({
	searchParams,
}: {
	searchParams: Promise<Record<string, string>>;
}) {
	const q = await searchParams;
	// GIS checks the HTTPS origin. Never disclose a verification or recovery URL.
	const google =
		process.env.GOOGLE_CLIENT_ID &&
		!q.token &&
		q.mode !== "recover" &&
		q.mode !== "register";
	return {
		referrer: google ? ("strict-origin" as const) : ("no-referrer" as const),
		robots: { index: false },
	};
}
export default async function Login({
	searchParams,
}: {
	searchParams: Promise<Record<string, string>>;
}) {
	const q = await searchParams,
		lang = await language(),
		t = languages[lang];
	const active = (await windows()).some((c) => c.active);
	const register = active && q.mode === "register" && !q.token;
	const mode = q.token ? "set" : q.mode === "recover" ? "recover" : "login";
	const title = register ? signup[lang] : t[mode];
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
						{register
							? tr(
									"Riceverai un link per verificare l’email e scegliere la password. Solo dopo potrai iniziare la domanda.",
									"You’ll receive a link to verify your email and set your password before starting your application.",
									"Recibirás un enlace para verificar tu correo y elegir tu contraseña antes de empezar la solicitud.",
								)[lang]
							: mode === "login"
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
					{q.status === "verify" && (
						<p role="status">
							{
								tr(
									"Controlla la posta e lo spam. Se l’indirizzo è nuovo, apri il link ricevuto per verificare l’email e scegliere la password. Se hai già un account, accedi o recupera la password.",
									"Check your inbox and spam. If your address is new, open the link to verify it and choose a password. For an existing account, sign in or reset your password.",
									"Revisa tu correo y el spam. Si es una dirección nueva, abre el enlace para verificarla y elegir una contraseña. Si ya tienes cuenta, inicia sesión o recupera la contraseña.",
								)[lang]
							}
						</p>
					)}
					{q.status === "google" && (
						<p className="error" role="status">
							{
								tr(
									"Usa lo stesso indirizzo Gmail verificato sul sito oppure accedi con la password.",
									"Use the same Gmail address verified on this site or sign in with your password.",
									"Usa la misma dirección Gmail verificada en este sitio o accede con tu contraseña.",
								)[lang]
							}
						</p>
					)}
					<form action={submit}>
						{register && (
							<>
								<label>
									{tr("Nome o nomi", "Given name(s)", "Nombre(s)")[lang]}
									<input
										name="firstName"
										autoComplete="given-name"
										maxLength={100}
										required
									/>
								</label>
								<label>
									{tr("Cognome o cognomi", "Surname(s)", "Apellido(s)")[lang]}
									<input
										name="lastName"
										autoComplete="family-name"
										maxLength={100}
										required
									/>
								</label>
							</>
						)}
						<input
							type="hidden"
							name="mode"
							value={register ? "register" : mode}
						/>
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
						{!register && mode !== "recover" && (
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
							{register
								? tr(
										"Invia link di verifica",
										"Send verification link",
										"Enviar enlace de verificación",
									)[lang]
								: title}
						</button>
					</form>
					{mode === "login" &&
						q.mode !== "register" &&
						process.env.GOOGLE_CLIENT_ID && (
							<GoogleButton
								clientId={process.env.GOOGLE_CLIENT_ID}
								lang={lang}
							/>
						)}
					{mode === "login" && !register && active && (
						<a className="btn" href={"/login?mode=register&lang=" + lang}>
							{signup[lang]}
						</a>
					)}
					<Link
						className="text-link"
						prefetch={false}
						href={{
							pathname: "/login",
							query: {
								lang,
								mode: register || mode === "recover" ? "login" : "recover",
							},
						}}
					>
						{register || mode === "recover" ? t.login : t.recover}
					</Link>
				</div>
			</div>
		</Site>
	);
}
