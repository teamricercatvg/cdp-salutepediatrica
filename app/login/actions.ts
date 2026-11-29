"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { backend, session } from "../../lib/access";

function value(data: FormData, key: string) {
	return String(data.get(key) ?? "");
}
export async function submit(data: FormData) {
	const mode = value(data, "mode"),
		email = value(data, "email").trim(),
		password = value(data, "password");
	const lang = ["en", "es"].includes(value(data, "lang"))
		? value(data, "lang")
		: "it";
	const base = "/login?lang=" + lang;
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
	if (!result.ok) redirect(base + "&status=error");
	const grant = await result.json();
	(await cookies()).set("cdp_session", grant.access_token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/",
		maxAge: grant.expires_in,
	});
	redirect("/area?lang=" + lang);
}
export async function logout() {
	const current = await session();
	if (current) await backend("/auth/v1/logout", {}, current.token);
	(await cookies()).delete("cdp_session");
	redirect("/login");
}
