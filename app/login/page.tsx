import { signup } from "@/lib/admissions/server";
import { GoogleButton } from "./google-button";
import { PasswordPair } from "./password-pair";
import { Site } from "../_components/site";
import { language, tr, url, nav, type Translation } from "@/lib/site";
import { languages } from "@/lib/access-copy";
import { submit } from "./actions";

type Query = Record<string, string>;
function googleClient(q: Query) {
	if (
		q.token ||
		(q.mode && q.mode !== "register" && q.mode !== "login") ||
		q.status === "verify"
	)
		return;
	return process.env.GOOGLE_CLIENT_ID;
}
export async function generateMetadata({
	searchParams,
}: {
	searchParams: Promise<Query>;
}) {
	return {
		referrer: googleClient(await searchParams)
			? ("strict-origin" as const)
			: ("no-referrer" as const),
		robots: { index: false },
	};
}
const messages: Record<string, Translation> = {
	verified: tr(
		"Controlla la posta e lo spam. Se hai richiesto un nuovo account apri il link ricevuto e premi «Conferma email». Se l’account è già attivo, accedi o recupera la password.",
		"Check your inbox and spam. For a new account, open the link and press “Confirm email”. If your account is already active, sign in or reset your password.",
		"Revisa tu correo y el spam. Si es una cuenta nueva, abre el enlace y pulsa «Confirmar correo». Si ya tienes cuenta, inicia sesión o recupera la contraseña.",
	),
	confirmed: tr(
		"Email confermata. Ora puoi accedere con Google o con la password scelta.",
		"Email confirmed. You can now sign in with Google or your chosen password.",
		"Correo confirmado. Ya puedes iniciar sesión con Google o con la contraseña que elegiste.",
	),
	google: tr(
		"Non è stato possibile accedere con Google. Se è il primo accesso, registrati e conferma l’email se richiesto. Altrimenti usa l’account Google associato o la password.",
		"Google sign-in failed. If you’re new, register and confirm your email if requested. Otherwise use your linked Google account or password.",
		"No se pudo acceder con Google. Si es tu primera vez, regístrate y confirma el correo si se solicita. Si ya tienes cuenta, usa el perfil de Google asociado o la contraseña.",
	),
	invalidLink: tr(
		"Link scaduto o già utilizzato. Se hai già confermato l’email puoi accedere.",
		"This link has expired or was used. If you already confirmed your email, sign in.",
		"El enlace ha caducado o ya se ha utilizado. Si ya confirmaste tu correo, inicia sesión.",
	),
	password: tr(
		"Controlla che le password coincidano e contengano almeno 12 caratteri.",
		"Check that the passwords match and contain at least 12 characters.",
		"Comprueba que las contraseñas coincidan y tengan al menos 12 caracteres.",
	),
	mailError: tr(
		"Invio non confermato. Attendi un minuto e richiedi un nuovo link.",
		"Delivery could not be confirmed. Wait a minute and request another link.",
		"No se pudo confirmar el envío. Espera un minuto y solicita otro enlace.",
	),
};
const confirm = tr("Conferma email", "Confirm email", "Confirmar correo");
const resend = tr(
	"Reinvia email di conferma",
	"Resend confirmation email",
	"Reenviar correo de confirmación",
);
export default async function Login({
	searchParams,
}: {
	searchParams: Promise<Query>;
}) {
	const q = await searchParams,
		lang = await language(),
		t = languages[lang];
	const mode = q.token
		? q.type === "signup"
			? "confirm"
			: "set"
		: q.mode === "register"
			? "register"
			: q.mode === "recover"
				? "recover"
				: q.mode === "resend"
					? "resend"
					: q.status === "verify"
						? "verify"
						: "login";
	const google = googleClient(q);
	const title = {
		register: signup[lang],
		login: t.login,
		recover: t.recover,
		set: t.set,
		confirm: confirm[lang],
		resend: resend[lang],
		verify: tr("Controlla la posta", "Check your inbox", "Revisa tu correo")[
			lang
		],
	}[mode];
	const text = {
		register: tr(
			"Scegli Google o inserisci i tuoi dati. Con Gmail o Google Workspace verificato accedi subito e ricevi un’email di benvenuto. Negli altri casi conferma l’indirizzo via email. Puoi registrarti anche prima dell’apertura delle candidature.",
			"Use Google or enter your details. With Gmail or verified Google Workspace you get immediate access and a welcome email. Otherwise, confirm your address by email. You can register before applications open.",
			"Usa Google o introduce tus datos. Con Gmail o Google Workspace verificado accedes de inmediato y recibes un correo de bienvenida. En los demás casos, confirma tu dirección por correo. Puedes registrarte antes de que se abran las solicitudes.",
		)[lang],
		login: tr(
			"Accedi alla tua area personale per consultare le candidature o gestire i corsi.",
			"Sign in to your account to view applications or manage courses.",
			"Accede a tu área personal para consultar solicitudes o gestionar los cursos.",
		)[lang],
		recover: tr(
			"Inserisci l’email del tuo account per ricevere il link di recupero.",
			"Enter your account email address to receive a reset link.",
			"Introduce el correo de tu cuenta para recibir el enlace de recuperación.",
		)[lang],
		confirm: tr(
			"Se hai richiesto tu la registrazione, conferma l’indirizzo per attivare il tuo account.",
			"If you requested this registration, confirm your email address to activate your account.",
			"Si solicitaste el registro, confirma tu correo para activar tu cuenta.",
		)[lang],
		resend: tr(
			"Usa l’indirizzo con cui ti sei registrato. Attendi almeno un minuto tra le richieste.",
			"Use the email you registered with. Wait at least one minute between requests.",
			"Usa el correo con el que te registraste. Espera al menos un minuto entre solicitudes.",
		)[lang],
		verify:
			tr(
				"Il mittente del messaggio di conferma è",
				"The confirmation email comes from",
				"El remitente del correo de confirmación es",
			)[lang] + " info@salutepediatricaglobale.it.",
		set: t.hint,
	}[mode];
	const status =
		mode === "verify"
			? messages.verified[lang]
			: Object.hasOwn(messages, q.status)
				? messages[q.status][lang]
				: ["error", "expired", "sent", "saved"].includes(q.status)
					? t[q.status as "error" | "expired" | "sent" | "saved"]
					: null;
	const login = url("/login", lang),
		join = "/login?mode=register&lang=" + lang,
		again = "/login?mode=resend&lang=" + lang;
	return (
		<Site path="/login" lang={lang} query={q}>
			<div className="wrap signin">
				<div className="stack">
					<p className="eyebrow">{t.area}</p>
					<h1>{title}</h1>
					<p className="lead">{text}</p>
					{mode === "login" ? (
						<div className="actions">
							<strong>
								{
									tr("Non hai un account?", "New here?", "¿No tienes cuenta?")[
										lang
									]
								}
							</strong>
							<a className="btn" href={join}>
								{signup[lang]}
							</a>
						</div>
					) : mode === "register" ? (
						<div className="actions">
							<strong>
								{
									tr(
										"Hai già un account?",
										"Already have an account?",
										"¿Ya tienes una cuenta?",
									)[lang]
								}
							</strong>
							<a className="text-link" href={login}>
								{t.login}
							</a>
						</div>
					) : null}
					<a
						className="text-link"
						href={url(
							mode === "login" || mode === "register"
								? "/ammissioni"
								: "/contatti",
							lang,
						)}
					>
						{
							nav[
								mode === "login" || mode === "register"
									? "/ammissioni"
									: "/contatti"
							][lang]
						}
					</a>
				</div>
				<div className="account card stack">
					{status && (
						<p
							role="status"
							className={
								[
									"error",
									"expired",
									"invalidLink",
									"mailError",
									"google",
									"password",
								].includes(q.status)
									? "error"
									: "success"
							}
						>
							{status}
						</p>
					)}
					{google && (
						<>
							<GoogleButton
								clientId={google}
								lang={lang}
								signup={mode === "register"}
							/>
							<div className="auth-alternative">
								{tr("oppure con email", "or use email", "o con correo")[lang]}
							</div>
						</>
					)}
					{mode !== "verify" && (
						<form action={submit}>
							<input type="hidden" name="mode" value={mode} />
							<input type="hidden" name="lang" value={lang} />
							{mode === "register" && (
								<div className="registration-names">
									<label>
										{tr("Nome", "Given name", "Nombre")[lang]}
										<input
											name="firstName"
											autoComplete="given-name"
											maxLength={100}
											required
										/>
									</label>
									<label>
										{tr("Cognome", "Surname", "Apellido")[lang]}
										<input
											name="lastName"
											autoComplete="family-name"
											maxLength={100}
											required
										/>
									</label>
								</div>
							)}
							{mode === "set" || mode === "confirm" ? (
								<>
									<input type="hidden" name="token" value={q.token} />
									<input type="hidden" name="type" value={q.type} />
								</>
							) : (
								<label>
									Email
									<input
										name="email"
										type="email"
										maxLength={254}
										autoComplete={mode === "register" ? "email" : "username"}
										required
									/>
								</label>
							)}
							{mode === "login" && (
								<label>
									{t.password}
									<input
										type="password"
										name="password"
										autoComplete="current-password"
										required
									/>
								</label>
							)}
							{(mode === "register" || mode === "set") && (
								<PasswordPair lang={lang} />
							)}
							<button type="submit" className="btn primary">
								{title}
							</button>
						</form>
					)}
					{mode === "login" || mode === "verify" ? (
						<>
							{mode === "verify" && (
								<a href={login} className="btn access">
									{t.login}
								</a>
							)}
							<a className="text-link" href={again}>
								{resend[lang]}
							</a>
							<a
								className="text-link"
								href={"/login?mode=recover&lang=" + lang}
							>
								{t.recover}
							</a>
						</>
					) : mode === "register" ? (
						<a className="text-link" href={url("/informazioni#privacy", lang)}>
							Privacy
						</a>
					) : (
						<a className="text-link" href={login}>
							{t.login}
						</a>
					)}
				</div>
			</div>
		</Site>
	);
}
