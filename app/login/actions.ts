"use server";
import { createHash } from "node:crypto";
import { setSession } from "@/lib/admissions/session";
import { cookies, headers } from "next/headers";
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
	if (mode === "register") {
		const first = value(data, "firstName").trim(),
			last = value(data, "lastName").trim();
		if (
			!first ||
			!last ||
			first.length > 100 ||
			last.length > 100 ||
			email.length > 254 ||
			!/^\S+@[^@\s]+\.[^@\s]+$/.test(email)
		)
			redirect(base + "&mode=register&status=error");
		const h = await headers();
		const network = createHash("sha256")
			.update(
				h.get("x-vercel-forwarded-for")?.split(",")[0] ||
					h.get("x-real-ip") ||
					"local",
			)
			.digest("hex");
		const reservation = await backend(
			"/rest/v1/rpc/reserve_candidate",
			{
				address: email.toLowerCase(),
				given_name: first,
				family_name: last,
				lang,
				network,
			},
			undefined,
			true,
		);
		const action = reservation.ok ? await reservation.json() : "closed";
		if (action === "closed") redirect(base + "&status=error");
		if (action === "invite" || action === "recover") {
			const mail =
				action === "invite"
					? await backend(
							"/auth/v1/invite",
							{ email: email.toLowerCase(), data: { language: lang } },
							undefined,
							true,
						)
					: await backend("/auth/v1/recover", { email });
			if (!mail.ok) redirect(base + "&mode=register&status=error");
		}
		redirect(base + "&status=verify");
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
	if (!result.ok) redirect(base + "&status=error");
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
