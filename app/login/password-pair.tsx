"use client";
import { useRef } from "react";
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
