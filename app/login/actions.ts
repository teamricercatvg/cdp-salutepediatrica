"use server";
import {
	register,
	resendRegistration,
	validAddress,
	validName,
} from "@/lib/admissions/registration";
import { locale } from "@/lib/access-copy";
import { setSession } from "@/lib/admissions/session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { backend, session } from "../../lib/access";

function value(data: FormData, key: string) {
	return String(data.get(key) ?? "");
}
export async function submit(data: FormData) {
	const mode = value(data, "mode"),
		email = value(data, "email").trim().toLowerCase(),
		password = value(data, "password");
	const lang = locale(value(data, "lang"));
	const base = "/login?lang=" + lang;
	if (mode === "register") {
		const first = value(data, "firstName").trim(),
			last = value(data, "lastName").trim();
		if (!validName(first) || !validName(last) || !validAddress(email))
			redirect(base + "&mode=register&status=error");
		if (
			password.length < 12 ||
			Buffer.byteLength(password) > 72 ||
			password !== value(data, "confirm")
		)
			redirect(base + "&mode=register&status=password");
		const sent = await register({ first, last, email, lang, password }).catch(
			() => false,
		);
		redirect(
			base + (sent ? "&status=verify" : "&mode=resend&status=mailError"),
		);
	}
	if (mode === "resend") {
		if (!validAddress(email)) redirect(base + "&mode=resend&status=error");
		const ok = await resendRegistration(email).catch(() => false);
		redirect(base + (ok ? "&status=verify" : "&mode=resend&status=mailError"));
	}
	if (mode === "confirm") {
		const token = value(data, "token");
		if (!/^[a-zA-Z0-9_-]{32,160}$/.test(token))
			redirect(base + "&mode=resend&status=invalidLink");
		const verified = await backend("/auth/v1/verify", {
			type: "signup",
			token_hash: token,
		});
		if (!verified.ok) redirect(base + "&mode=resend&status=invalidLink");
		const grant = await verified.json();
		if (
			!grant.user?.email_confirmed_at ||
			!grant.user?.app_metadata?.cdp_signup
		)
			redirect(base + "&status=error");
		// Never establish a browser session by simply following a confirmation email.
		await backend("/auth/v1/logout?scope=local", {}, grant.access_token);
		redirect(base + "&status=confirmed");
	}
	if (mode === "recover") {
		await backend("/auth/v1/recover", { email });
		redirect(base + "&status=sent");
	}
	if (mode === "set") {
		const type = value(data, "type");
		if (
			!["invite", "recovery"].includes(type) ||
			password.length < 12 ||
			password !== value(data, "confirm")
		)
			redirect(
				base +
					"&status=error&type=" +
					encodeURIComponent(type) +
					"&token=" +
					encodeURIComponent(value(data, "token")),
			);
		const verified = await backend("/auth/v1/verify", {
			token_hash: value(data, "token"),
			type,
		});
		if (!verified.ok) redirect(base + "&status=expired");
		const grant = await verified.json();
		const updated = await backend(
			"/auth/v1/user",
			{ password },
			grant.access_token,
			false,
			"PUT",
		);
		if (!updated.ok) redirect(base + "&status=expired");
		await backend("/auth/v1/logout", {}, grant.access_token);
		redirect(base + "&status=saved");
	}
	const result = await backend("/auth/v1/token?grant_type=password", {
		email,
		password,
	});
	if (!result.ok) {
		const failure = await result.json().catch(() => ({}));
		if (failure.error_code === "email_not_confirmed")
			redirect(base + "&status=verify");
		redirect(base + "&status=error");
	}
	const grant = await result.json();
	if (!grant.user?.email_confirmed_at) redirect(base + "&status=error");
	await setSession(grant);
	redirect("/area?lang=" + lang);
}
export async function logout() {
	const current = await session();
	if (current) await backend("/auth/v1/logout", {}, current.token);
	(await cookies()).delete("cdp_session");
	redirect("/login");
}
