"use client";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { challenge, signInGoogle } from "./google";
import type { Language } from "@/lib/site";
import { t } from "@/lib/admissions/form";

type Identity = {
	initialize: (config: {
		client_id: string;
		nonce: string;
		callback: (r: { credential: string }) => void;
		auto_select: boolean;
		context: string;
	}) => void;
	renderButton: (parent: HTMLElement, options: object) => void;
};
type Names = { first: string; last: string };
export function GoogleButton({
	clientId,
	lang,
	signup = false,
}: {
	clientId: string;
	lang: Language;
	signup?: boolean;
}) {
	const ref = useRef<HTMLDivElement>(null),
		[ready, setReady] = useState(false),
		[error, setError] = useState(false),
		[busy, setBusy] = useState(false);
	const [missing, setMissing] = useState<
		(Names & { credential: string }) | null
	>(null);
	useEffect(() => {
		if (!ready) return;
		let active = true;
		challenge()
			.then((nonce) => {
				if (!active || !ref.current) return;
				const api = (
					window as unknown as { google: { accounts: { id: Identity } } }
				).google.accounts.id;
				api.initialize({
					client_id: clientId,
					nonce,
					auto_select: false,
					context: signup ? "signup" : "signin",
					callback: ({ credential }) => {
						if (!active) return;
						setBusy(true);
						void signInGoogle(credential, lang, signup)
							.then((names) => {
								if (names) setMissing({ ...names, credential });
							})
							.catch(() => setError(true))
							.finally(() => setBusy(false));
					},
				});
				api.renderButton(ref.current, {
					theme: "outline",
					size: "large",
					locale: lang,
					text: signup ? "signup_with" : "signin_with",
				});
			})
			.catch(() => setError(true));
		return () => {
			active = false;
		};
	}, [ready, lang, clientId, signup]);
	return (
		<div className="google-entry">
			<Script
				src="https://accounts.google.com/gsi/client"
				onReady={() => setReady(true)}
				onError={() => setError(true)}
			/>
			<div hidden={!!missing} ref={ref} />
			{missing && (
				<form
					onSubmit={async (e) => {
						e.preventDefault();
						const data = new FormData(e.currentTarget);
						setBusy(true);
						try {
							const names = await signInGoogle(missing.credential, lang, true, {
								first: String(data.get("first")),
								last: String(data.get("last")),
							});
							if (names)
								setMissing({ ...names, credential: missing.credential });
						} catch {
							setError(true);
						} finally {
							setBusy(false);
						}
					}}
				>
					<p>
						{
							t(
								"Completa il nome per registrarti con Google.",
								"Complete your name to register with Google.",
								"Completa tu nombre para registrarte con Google.",
							)[lang]
						}
					</p>
					<label>
						{t("Nome", "Given name", "Nombre")[lang]}
						<input
							name="first"
							autoComplete="given-name"
							maxLength={100}
							defaultValue={missing.first}
							required
						/>
					</label>
					<label>
						{t("Cognome", "Surname", "Apellido")[lang]}
						<input
							name="last"
							autoComplete="family-name"
							maxLength={100}
							defaultValue={missing.last}
							required
						/>
					</label>
					<button type="submit" className="btn primary" disabled={busy}>
						{
							t(
								"Continua con Google",
								"Continue with Google",
								"Continuar con Google",
							)[lang]
						}
					</button>
				</form>
			)}
			{busy && (
				<small role="status">
					{t("Verifica in corso…", "Verifying…", "Verificando…")[lang]}
				</small>
			)}
			{error && (
				<small role="alert">
					{
						t(
							"Google non disponibile. Ricarica la pagina o usa l’email.",
							"Google unavailable. Reload the page or use email.",
							"Google no está disponible. Recarga la página o usa el correo.",
						)[lang]
					}
				</small>
			)}
		</div>
	);
}
