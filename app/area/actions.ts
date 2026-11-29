"use server";
import { redirect } from "next/navigation";
import { backend, session } from "../../lib/access";
import { locale } from "../../lib/access-copy";
export async function manage(form: FormData) {
	const current = await session();
	if (!current) redirect("/login");
	const read = (key: string) => String(form.get(key) ?? "").trim();
	const lang = locale(read("lang")),
		email = read("email").toLowerCase(),
		operation = read("operation");
	const targetLanguage = locale(read("language"));
	const wanted =
		read("role") === "both" ? ["teacher", "tutor"] : [read("role")];
	const request = await backend(
		"/rest/v1/rpc/manage_staff",
		{
			address: email,
			operation,
			wanted: ["invite", "roles"].includes(operation) ? wanted : [],
			label: read("name"),
			locale: targetLanguage,
		},
		current.token,
	);
	let ok = request.ok;
	if (ok && ["invite", "resend"].includes(operation)) {
		const mail = await backend(
			"/auth/v1/invite",
			{ email, data: { language: targetLanguage } },
			undefined,
			true,
		);
		ok = mail.ok;
		// A recipient who verified the address but abandoned setup needs a recovery link.
		if (
			!ok &&
			operation === "resend" &&
			(await mail.json()).error_code === "email_exists"
		) {
			ok = (await backend("/auth/v1/recover", { email })).ok;
		}
	}
	redirect("/area?lang=" + lang + "&status=" + (ok ? "done" : "failed"));
}
