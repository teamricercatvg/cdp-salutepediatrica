"use client";
import { useRef, useState } from "react";
import { languages } from "@/lib/access-copy";
import type { Language } from "@/lib/site";
import { t } from "@/lib/admissions/form";

export function PasswordPair({ lang }: { lang: Language }) {
	const first = useRef<HTMLInputElement>(null),
		second = useRef<HTMLInputElement>(null);
	function check() {
		if (!first.current || !second.current) return;
		const password = first.current.value;
		first.current.setCustomValidity(
			new TextEncoder().encode(password).length > 72
				? t(
						"Scegli una password più breve (massimo 72 byte).",
						"Use a shorter password (72 bytes maximum).",
						"Usa una contraseña más corta (máximo 72 bytes).",
					)[lang]
				: "",
		);
		second.current.setCustomValidity(
			second.current.value !== password
				? t(
						"Le due password non coincidono.",
						"Passwords do not match.",
						"Las contraseñas no coinciden.",
					)[lang]
				: "",
		);
	}
	return (
		<>
			<label>
				{languages[lang].password}
				<input
					ref={first}
					type="password"
					autoComplete="new-password"
					name="password"
					minLength={12}
					onInput={check}
					required
					aria-describedby="password-hint"
				/>
				<small id="password-hint">{languages[lang].hint}</small>
			</label>
			<label>
				{languages[lang].confirm}
				<input
					ref={second}
					type="password"
					autoComplete="new-password"
					name="confirm"
					minLength={12}
					onInput={check}
					required
				/>
			</label>
		</>
	);
}

export function LoginPassword({ lang }: { lang: Language }) {
	const [visible, setVisible] = useState(false);
	const label = visible
		? t("Nascondi password", "Hide password", "Ocultar contraseña")
		: t("Mostra password", "Show password", "Mostrar contraseña");
	return (
		<div className="login-password">
			<label htmlFor="login-password">{languages[lang].password}</label>
			<div>
				<input
					id="login-password"
					type={visible ? "text" : "password"}
					name="password"
					autoComplete="current-password"
					required
				/>
				<button
					type="button"
					onClick={() => setVisible(!visible)}
					aria-label={label[lang]}
					title={label[lang]}
					aria-controls="login-password"
				>
					<svg
						width="22"
						height="22"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.8"
						strokeLinecap="round"
						aria-hidden="true"
					>
						<path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
						<circle cx="12" cy="12" r="3" />
						{visible && <path d="M3 3L21 21" />}
					</svg>
				</button>
			</div>
		</div>
	);
}
