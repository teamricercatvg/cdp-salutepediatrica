"use server";
import { romeInstant } from "@/lib/admissions/rome";
import { redirect } from "next/navigation";
import { locale } from "@/lib/access-copy";
import { backend } from "@/lib/access";
import { management, signedIn } from "@/lib/admissions/server";
export async function manageCall(data: FormData) {
	const user = await signedIn();
	if (!management(user)) redirect("/area");
	const value = (k: string) => String(data.get(k) ?? "").trim(),
		lang = locale(value("lang"));
	const config = value("op") === "config",
		target = value("target");
	if (!/^[a-f0-9-]{36}$/.test(target)) redirect("/area");
	const path = "/area/domande" + (config ? "" : "/" + target) + "?lang=" + lang;
	if (config && value("publish") === "yes" && !value("confirmed"))
		redirect(path + "&status=failed");
	const result = config
		? await backend(
				"/rest/v1/rpc/configure_admission",
				{
					target,
					label: value("label"),
					starts: romeInstant(value("starts")),
					ends: romeInstant(value("ends")),
					publish: value("publish") === "yes",
				},
				user.token,
			)
		: await backend(
				"/rest/v1/rpc/record_admission_step",
				{
					target,
					expected: Number(value("revision")),
					step: value("step"),
					note: value("note"),
				},
				user.token,
			);
	redirect(path + "&status=" + (result.ok ? "done" : "failed"));
}

export async function reviewClinical(data: FormData) {
	const user = await signedIn();
	if (!management(user)) redirect("/area");
	const target = String(data.get("target"));
	if (!/^[a-f0-9-]{36}$/.test(target)) redirect("/area");
	const lang = locale(String(data.get("lang")));
	const result = await backend(
		"/rest/v1/rpc/review_clinical_document",
		{
			target,
			slot: data.get("slot"),
			outcome: data.get("decision"),
			expected_file: data.get("file") || null,
			expected_revision: Number(data.get("revision")),
		},
		user.token,
	);
	redirect(
		`/area/domande/${target}?lang=${lang}&status=${result.ok ? "done" : "failed"}#clinical`,
	);
}
