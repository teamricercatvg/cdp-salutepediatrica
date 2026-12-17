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
	}) => void;
	renderButton: (parent: HTMLElement, options: object) => void;
};
export function GoogleButton({
	clientId,
	lang,
}: {
	clientId: string;
	lang: Language;
}) {
	const ref = useRef<HTMLDivElement>(null),
		[ready, setReady] = useState(false),
		[error, setError] = useState(false);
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
					callback: (r) => {
						void signInGoogle(r.credential, lang).catch(() => setError(true));
					},
				});
				api.renderButton(ref.current, {
					theme: "outline",
					size: "large",
					locale: lang,
					text: "signin_with",
				});
			})
			.catch(() => setError(true));
		return () => {
			active = false;
		};
	}, [ready, lang, clientId]);
	return (
		<div>
			<Script
				src="https://accounts.google.com/gsi/client"
				onReady={() => setReady(true)}
				onError={() => setError(true)}
			/>
			<div ref={ref} />
			<small>
				{error
					? t(
							"Google non disponibile. Accedi con la password.",
							"Google unavailable. Sign in with your password.",
							"Google no disponible. Usa tu contraseña.",
						)[lang]
					: t(
							"Per candidati con un account Gmail già verificato sul sito.",
							"For applicants with a Gmail account already verified on this site.",
							"Para solicitantes con una cuenta de Gmail ya verificada en este sitio.",
						)[lang]}
			</small>
		</div>
	);
}
